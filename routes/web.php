<?php

use App\Http\Controllers\LandingController;
use App\Http\Controllers\StudioController;
use Illuminate\Support\Facades\Route;

Route::get('/', LandingController::class)->name('home');
Route::get('/studio', StudioController::class)->name('studio');
