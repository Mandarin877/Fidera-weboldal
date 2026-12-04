# Lead-fogadó (Rackhost, PHP)

1. Rackhost → aldomain: `api.fiderageneral.com` a WP Tárhely Mini csomaghoz (a DNS-bejegyzést a Rackhost DNS zónában kell felvenni).
2. Rackhost → Email: postafiók létrehozása, például `noreply@fiderageneral.com`.
3. A `lead.php`, `.htaccess` és a `lead-config.example.php` (átnevezve `lead-config.php`-ra, kitöltve) az aldomain mappájába kerül.
4. Teszt: kvíz kitöltése, a levélnek meg kell érkeznie az `infofiderageneral@gmail.com` címre.
