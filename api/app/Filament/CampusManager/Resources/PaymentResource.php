<?php

namespace App\Filament\CampusManager\Resources;

use App\Domain\Billing\Models\Payment;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class PaymentResource extends Resource
{
    protected static ?string $model = Payment::class;
    
    protected static ?string $navigationIcon = 'heroicon-o-credit-card';
    
    protected static ?string $navigationGroup = 'Billing';
    
    protected static ?string $navigationLabel = 'Payments';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\TextInput::make('reference')->required(),
                Forms\Components\TextInput::make('student_id')->required(),
                Forms\Components\TextInput::make('amount_paise')->required()->numeric(),
                Forms\Components\Select::make('mode')->options([
                    'razorpay' => 'Razorpay',
                    'cash' => 'Cash',
                    'card' => 'Card',
                ])->required(),
                Forms\Components\Select::make('status')->options([
                    'pending' => 'Pending',
                    'confirmed' => 'Confirmed',
                    'failed' => 'Failed',
                ])->required(),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('reference')->searchable(),
                Tables\Columns\TextColumn::make('student_id'),
                Tables\Columns\TextColumn::make('amount_paise')->label('Amount (₹)')->formatStateUsing(fn($v)=>number_format($v/100,2)),
                Tables\Columns\BadgeColumn::make('mode')->colors(['primary']),
                Tables\Columns\BadgeColumn::make('status')->colors(['success'=>'confirmed','warning'=>'pending','danger'=>'failed']),
                Tables\Columns\TextColumn::make('created_at')->dateTime(),
            ])
            ->filters([])
            ->actions([])
            ->bulkActions([]);
    }

    public static function getPages(): array
    {
        return [
            'index' => \App\Filament\CampusManager\Resources\PaymentResource\Pages\ListPayments::route('/'),
        ];
    }
}
