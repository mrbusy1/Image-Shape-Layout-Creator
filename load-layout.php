<?php
session_start();
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    $response['message'] = 'Invalid request.';
    echo json_encode($response);
    exit;
}

$dir = __DIR__ . '/layouts/';

if (isset($_GET['list'])) {
    $files = [];
    if (is_dir($dir)) {
        foreach (new DirectoryIterator($dir) as $f) {
            if ($f->isFile() && $f->getExtension() === 'json') {
                $files[] = $f->getBasename('.json');
            }
        }
    }
    $response['success'] = true;
    $response['layouts'] = $files;
    echo json_encode($response);
    exit;
}

if (!isset($_GET['name'])) {
    $response['message'] = 'No layout name.';
    echo json_encode($response);
    exit;
}

$name = preg_replace('/[^a-zA-Z0-9_\- ]/', '', $_GET['name']);
$path = $dir . $name . '.json';

if (!file_exists($path)) {
    $response['message'] = 'Layout not found.';
    echo json_encode($response);
    exit;
}

$data = json_decode(file_get_contents($path), true);
if ($data === null) {
    $response['message'] = 'Invalid layout file.';
    echo json_encode($response);
    exit;
}

$response['success'] = true;
$response['data'] = $data;
$response['name'] = $name;
echo json_encode($response);
