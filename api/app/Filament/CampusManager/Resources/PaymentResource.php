<?php

namespace App\Filament\CampusManager\Resources;

use App\Domain\Billing\Models\Payment;
use Filament\Resources\Resource;
use Filament\Resources\Table;
use Filament\Tables;

class PaymentResource extends Resource
{
    protected static ?string $model = Payment::class;
    protected static ?string $navigationGroup = 'Billing';
    protected static ?string $navigationLabel = 'Payments';

    public static function table(Table $table): Table
    {
        return $table->columns([
            Tables\Columns\TextColumn::make('reference')->searchable(),
            Tables\Columns\TextColumn::make('student_id'),
            Tables\Columns\TextColumn::make('amount_paise')->label('Amount (₹)')->formatStateUsing(fn($v)=>number_format($v/100,2)),
            Tables\Columns\BadgeColumn::make('mode')->colors(['primary']),
            Tables\Columns\BadgeColumn::make('status')->colors(['success'=>'confirmed','warning'=>'pending','danger'=>'failed']),
            Tables\Columns\TextColumn::make('created_at')->dateTime(),
        ])->filters([])->actions([])->bulkActions([]);
    }
}
