<?php
session_start();
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request.';
    echo json_encode($response);
    exit;
}

$input = json_decode(file_get_contents('php://input'), true);
if (!$input || empty($input['name']) || !isset($input['data'])) {
    $response['message'] = 'Missing name or data.';
    echo json_encode($response);
    exit;
}

$name = preg_replace('/[^a-zA-Z0-9_\- ]/', '', $input['name']);
if (strlen($name) < 1) {
    $response['message'] = 'Invalid name.';
    echo json_encode($response);
    exit;
}

$dir = __DIR__ . '/layouts/';
if (!is_dir($dir) && !mkdir($dir, 0755, true)) {
    $response['message'] = 'Cannot create layouts directory.';
    echo json_encode($response);
    exit;
}

$path = $dir . $name . '.json';
if (file_put_contents($path, json_encode($input['data'], JSON_PRETTY_PRINT))) {
    $response['success'] = true;
    $response['message'] = 'Layout saved.';
} else {
    $response['message'] = 'Save failed.';
}

echo json_encode($response);
