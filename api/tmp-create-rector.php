<?php
$tenantId = '7b3bf411-3eb2-41cb-98e7-3481bc481bda';
$dbPath = __DIR__ . '/database/tenants/tenant_' . $tenantId . '.sqlite';
$pdo = new PDO('sqlite:' . $dbPath);
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
$now = date('Y-m-d H:i:s');
$password = password_hash('demo123', PASSWORD_BCRYPT);
$stmt = $pdo->prepare("INSERT INTO users (phone,name,email,password,kind,archived,created_at,updated_at) VALUES (:phone,:name,:email,:password,'staff',0,:now,:now)");
$stmt->execute([':phone'=>'+919900000003',':name'=>'Demo Rector',':email'=>'rector@demo.local',':password'=>$password,':now'=>$now]);
$userId = $pdo->lastInsertId();
$pdo->exec("INSERT INTO user_roles (user_id,role,created_at,updated_at) VALUES ($userId,'Rector','$now','$now')");
echo "OK:$userId\n";
?>
