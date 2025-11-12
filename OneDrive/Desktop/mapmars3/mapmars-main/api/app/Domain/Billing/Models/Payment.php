<?php

namespace App\Domain\Billing\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model {
    protected $fillable = ['tenant_id','student_id','reference','amount_paise','mode','status','receipt_key','meta'];
    protected $casts = ['meta'=>'array'];
}
