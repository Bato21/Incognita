-- PostGIS goes in "extensions", never in "public": otherwise spatial_ref_sys
-- would be exposed through the Data API.
create extension if not exists postgis with schema extensions;
