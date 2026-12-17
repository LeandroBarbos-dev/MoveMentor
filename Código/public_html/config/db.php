<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);


$host = 'localhost';
$dbname = 'u245691198_movementor';
$username = 'u245691198_cefet';
$password = 'Cefet2022';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo "Erro ao conectar ao banco de dados: " . $e->getMessage();
    exit;
}
?>
