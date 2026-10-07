<?php
session_start();
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request method.';
    echo json_encode($response);
    exit;
}

if (!isset($_FILES['image'])) {
    $response['message'] = 'No file received.';
    echo json_encode($response);
    exit;
}

$file = $_FILES['image'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    $errMap = [
        UPLOAD_ERR_INI_SIZE   => 'File exceeds server size limit.',
        UPLOAD_ERR_FORM_SIZE  => 'File exceeds form size limit.',
        UPLOAD_ERR_PARTIAL    => 'File only partially uploaded.',
        UPLOAD_ERR_NO_FILE    => 'No file was selected.',
        UPLOAD_ERR_NO_TMP_DIR => 'Server temp folder missing.',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file.',
        UPLOAD_ERR_EXTENSION  => 'Upload blocked by extension.'
    ];
    $response['message'] = $errMap[$file['error']] ?? 'Upload error code ' . $file['error'];
    echo json_encode($response);
    exit;
}

$allowed = ['image/jpeg', 'image/png', 'image/webp'];
$ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
$allowedExts = ['jpg', 'jpeg', 'png', 'webp'];

if (!in_array($file['type'], $allowed) && !in_array($ext, $allowedExts)) {
    $response['message'] = 'Only JPG, JPEG, PNG, and WebP images are allowed.';
    echo json_encode($response);
    exit;
}

$maxSize = 15 * 1024 * 1024;
if ($file['size'] > $maxSize) {
    $mb = round($file['size'] / 1048576, 1);
    $response['message'] = "File is {$mb}MB. Maximum is 15MB.";
    echo json_encode($response);
    exit;
}

$uploadDir = __DIR__ . '/uploads/';
if (!is_dir($uploadDir) && !mkdir($uploadDir, 0755, true)) {
    $response['message'] = 'Cannot create uploads directory.';
    echo json_encode($response);
    exit;
}

$filename = uniqid('img_') . '.' . $ext;
if (!move_uploaded_file($file['tmp_name'], $uploadDir . $filename)) {
    $response['message'] = 'Failed to save file. Check directory permissions.';
    echo json_encode($response);
    exit;
}

list($w, $h) = getimagesize($uploadDir . $filename);

$response['success'] = true;
$response['url'] = 'uploads/' . $filename;
$response['filename'] = $filename;
$response['width'] = $w;
$response['height'] = $h;
$response['size'] = $file['size'];

echo json_encode($response);
