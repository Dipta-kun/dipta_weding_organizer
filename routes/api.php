<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

use App\Http\Controllers\Api\DiptaController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/sync', [DiptaController::class, 'sync']);
Route::post('/upload', [DiptaController::class, 'upload']);

// Admin routes
Route::post('/admin/login', [DiptaController::class, 'adminLogin']);
Route::get('/admin', [DiptaController::class, 'adminProfile']);
Route::put('/admin/{id}', [DiptaController::class, 'adminUpdateProfile']);

// Company info routes
Route::get('/company', [DiptaController::class, 'companyInfo']);
Route::put('/company', [DiptaController::class, 'companyUpdate']);

// Generic CRUD routes
Route::get('/{table}', [DiptaController::class, 'getAll']);
Route::get('/{table}/{id}', [DiptaController::class, 'getOne']);
Route::post('/{table}', [DiptaController::class, 'create']);
Route::put('/{table}/{id}', [DiptaController::class, 'update']);
Route::delete('/{table}/{id}', [DiptaController::class, 'destroy']);
