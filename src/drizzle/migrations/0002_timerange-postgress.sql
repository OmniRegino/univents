-- Custom SQL migration file, put you code below! --
-- Custom SQL migration file, put you code below! --
CREATE OR REPLACE FUNCTION time_subtype_diff(x time, y time)
RETURNS float8 AS
$$
SELECT EXTRACT(EPOCH FROM (x - y));
$$
LANGUAGE sql
STRICT
IMMUTABLE;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_type WHERE typname = 'timerange'
    ) THEN
        CREATE TYPE timerange AS RANGE (
            subtype = time,
            subtype_diff = time_subtype_diff
        );
    END IF;
END
$$;