<?php
/* Másolja lead-config.php néven a Rackhost tárhelyre (lead.php mellé), és írja át az értékeket.
   A lead-config.php NEM kerül a GitHubra. */
return [
    'allowed_origins' => ['https://fiderageneral.com', 'https://www.fiderageneral.com'],
    'to_email'   => 'infofiderageneral@gmail.com',     // ide érkeznek a lead-ek
    'from_email' => 'noreply@fiderageneral.com',        // a Rackhoston létező, a domainhez tartozó cím
    'from_name'  => 'Fidera ajánlatkérés',
];
