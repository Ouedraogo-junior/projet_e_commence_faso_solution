<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Activite;

class ActiviteController extends Controller
{
    public function index()
    {
        return Activite::with('utilisateur:id,name')
            ->orderByDesc('created_at')
            ->paginate(30);
    }
}