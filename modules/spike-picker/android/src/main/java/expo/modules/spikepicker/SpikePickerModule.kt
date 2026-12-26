package expo.modules.spikepicker

import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.os.ext.SdkExtensions
import android.provider.MediaStore
import android.provider.OpenableColumns
import androidx.exifinterface.media.ExifInterface
import expo.modules.kotlin.Promise
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlin.concurrent.thread

private const val REQUEST_CODE = 58058

// MediaStore.EXTRA_REQUEST_LOCATION_METADATA_ACCESS, API 37.1 or SDK extension 23 on Android 13+.
// Written as text because this project may compile against an older SDK.
private const val EXTRA_REQUEST_LOCATION = "android.provider.extra.REQUEST_LOCATION_METADATA_ACCESS"

/** Spike only: opens each Android picker directly, to compare what each one leaves in the EXIF. */
class SpikePickerModule : Module() {
  private var pending: Promise? = null

  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("SpikePicker")

    Function("info") {
      mapOf(
        "model" to "${Build.MANUFACTURER} ${Build.MODEL}",
        "sdk" to Build.VERSION.SDK_INT,
        "extension33" to
          if (Build.VERSION.SDK_INT >= 33) SdkExtensions.getExtensionVersion(33) else 0
      )
    }

    AsyncFunction("pick") { mode: String, promise: Promise ->
      if (pending != null) {
        promise.reject(CodedException("ERR_BUSY", "A picker is already open", null))
        return@AsyncFunction
      }
      val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
      pending = promise
      try {
        activity.startActivityForResult(createIntent(mode), REQUEST_CODE)
      } catch (error: Exception) {
        pending = null
        promise.reject(CodedException("ERR_LAUNCH", error.toString(), error))
      }
    }

    OnActivityResult { _, payload ->
      if (payload.requestCode != REQUEST_CODE) return@OnActivityResult
      val promise = pending ?: return@OnActivityResult
      pending = null
      val uris = if (payload.resultCode == Activity.RESULT_OK) payload.data.uris() else emptyList()
      thread {
        try {
          promise.resolve(uris.map(::describe))
        } catch (error: Exception) {
          promise.reject(CodedException("ERR_READ", error.toString(), error))
        }
      }
    }
  }

  private fun createIntent(mode: String): Intent = when (mode) {
    "photo-picker", "photo-picker-location" ->
      Intent(MediaStore.ACTION_PICK_IMAGES).apply {
        type = "image/*"
        putExtra(MediaStore.EXTRA_PICK_IMAGES_MAX, 100)
        if (mode == "photo-picker-location") putExtra(EXTRA_REQUEST_LOCATION, true)
      }

    "get-content", "open-document" ->
      Intent(if (mode == "get-content") Intent.ACTION_GET_CONTENT else Intent.ACTION_OPEN_DOCUMENT)
        .addCategory(Intent.CATEGORY_OPENABLE)
        .setType("image/*")
        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)

    else -> throw IllegalArgumentException("Unknown mode: $mode")
  }

  private fun Intent?.uris(): List<Uri> {
    val clip = this?.clipData ?: return listOfNotNull(this?.data)
    return (0 until clip.itemCount).map { clip.getItemAt(it).uri }
  }

  private fun describe(uri: Uri): Map<String, Any?> {
    val resolver = context.contentResolver
    val result = mutableMapOf<String, Any?>(
      "type" to resolver.getType(uri),
      "authority" to uri.authority
    )
    resolver.query(uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null)
      ?.use {
        if (it.moveToFirst()) {
          result["name"] = it.getString(0)
          result["size"] = it.getLong(1).toDouble()
        }
      }
    try {
      val exif = resolver.openInputStream(uri)?.use { ExifInterface(it) }
      result["date"] = exif?.getAttribute(ExifInterface.TAG_DATETIME_ORIGINAL)
      result["offset"] = exif?.getAttribute(ExifInterface.TAG_OFFSET_TIME_ORIGINAL)
      exif?.latLong?.let {
        result["latitude"] = it[0]
        result["longitude"] = it[1]
      }
    } catch (error: Exception) {
      result["error"] = error.toString()
    }
    result["requireOriginal"] = tryRequireOriginal(uri)
    return result
  }

  /** The documented MediaStore route. The docs do not say whether it accepts picker URIs. */
  private fun tryRequireOriginal(uri: Uri): String = try {
    val original = MediaStore.setRequireOriginal(uri)
    val hasGps = context.contentResolver.openInputStream(original)
      ?.use { ExifInterface(it).latLong != null }
    if (hasGps == true) "gps" else "no-gps"
  } catch (error: Exception) {
    error.javaClass.simpleName
  }
}
