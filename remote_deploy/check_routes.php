<?php
require_once __DIR__ . '/bootstrap/app.php';

echo "Campus Manager Routes:\n";
echo "====================\n";

$routes = app('router')->getRoutes();
foreach($routes as $route) {
    $name = $route->getName();
    if($name && strpos($name, 'filament.campus-manager') !== false) {
        echo $name . "\n";
    }
}

echo "\nAll routes with 'campus-manager':\n";
echo "=================================\n";

foreach($routes as $route) {
    $name = $route->getName();
    if($name && strpos($name, 'campus-manager') !== false) {
        echo $name . "\n";
    }
}







