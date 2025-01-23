DELETE FROM adminevent;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'adminevent';
VACUUM;

DELETE FROM approval;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'approval';
VACUUM;

DELETE FROM biostar_event;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'biostar_event';
VACUUM;

DELETE FROM bypass;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'bypass';
VACUUM;

DELETE FROM central_cpevent;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'central_cpevent';
VACUUM;

DELETE FROM cpevent;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'cpevent';
VACUUM;

DELETE FROM driver;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'driver';
VACUUM;

DELETE FROM local_adminevent;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'local_adminevent';
VACUUM;

DELETE FROM organization;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'organization';
VACUUM;

DELETE FROM temp;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'temp';
VACUUM;

DELETE FROM vehicle;
UPDATE SQLITE_SEQUENCE SET seq = 0 WHERE name = 'vehicle';
VACUUM;
