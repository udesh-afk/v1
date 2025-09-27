<?php

namespace App\Filament\CampusManager\Resources;

use App\Filament\CampusManager\Resources\OutPassResource\Pages;
use App\Models\Domain\OutPass\OutPass;
use App\Models\Hostel;
use Filament\Forms;
use Filament\Forms\Components\Section;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\BadgeColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\Auth;

class OutPassResource extends Resource
{
    protected static ?string $model = OutPass::class;

    protected static ?string $navigationIcon = 'heroicon-o-ticket';

    protected static ?string $navigationLabel = 'Out-Pass Requests';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                Section::make('Decision')
                    ->schema([
                        Select::make('status')
                            ->options([
                                'approved' => 'Approve',
                                'declined' => 'Decline',
                            ])
                            ->required(),
                        Textarea::make('note')
                            ->label('Decision note')
                            ->maxLength(500),
                    ])->description('Approve or decline the request'),
            ]);
    }

    public static function table(Table $table): Table
    {
        $tenantId = Auth::user()?->tenant_id;

        return $table
            ->modifyQueryUsing(fn (Builder $query) => $query->where('tenant_id', $tenantId))
            ->columns([
                TextColumn::make('student.user.name')->label('Student')->searchable()->sortable(),
                TextColumn::make('hostel.name')->label('Hostel')->sortable(),
                BadgeColumn::make('reason')->label('Reason')->colors([
                    'primary' => 'normal',
                    'warning' => 'leave',
                    'danger' => 'sick',
                ]),
                IconColumn::make('overnight')->label('Overnight')->boolean(),
                BadgeColumn::make('status')->label('Status')->colors([
                    'warning' => 'pending',
                    'success' => 'approved',
                    'danger' => 'declined',
                    'gray' => 'cancelled',
                ])->sortable(),
                TextColumn::make('requested_at')->label('Requested')->dateTime('d M Y H:i')->sortable(),
                TextColumn::make('valid_until')->label('Valid Until')->dateTime('d M Y H:i'),
            ])
            ->defaultSort('requested_at', 'desc')
            ->filters([
                SelectFilter::make('hostel')->relationship('hostel', 'name'),
                SelectFilter::make('status')->options([
                    'pending' => 'Pending',
                    'approved' => 'Approved',
                    'declined' => 'Declined',
                    'cancelled' => 'Cancelled',
                ]),
                TernaryFilter::make('overnight')->label('Overnight'),
            ])
            ->actions([
                Tables\Actions\EditAction::make()
                    ->visible(fn (OutPass $record) => $record->status->value === 'pending'),
                Tables\Actions\Action::make('cancel')
                    ->label('Cancel')
                    ->requiresConfirmation()
                    ->color('danger')
                    ->action(fn (OutPass $record) => $record->forceFill([
                        'status' => 'cancelled',
                        'decided_at' => now(),
                    ])->save())
                    ->visible(fn (OutPass $record) => in_array($record->status->value, ['approved', 'pending'], true)),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\BulkAction::make('approve')
                        ->label('Approve selected')
                        ->color('success')
                        ->requiresConfirmation()
                        ->action(fn (Builder $records) => $records
                            ->where('status', 'pending')
                            ->update([
                                'status' => 'approved',
                                'decided_at' => now(),
                            ])),
                    Tables\Actions\BulkAction::make('decline')
                        ->label('Decline selected')
                        ->color('danger')
                        ->requiresConfirmation()
                        ->action(fn (Builder $records) => $records
                            ->where('status', 'pending')
                            ->update([
                                'status' => 'declined',
                                'decided_at' => now(),
                            ])),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListOutPasses::route('/'),
            'edit' => Pages\EditOutPass::route('/{record}/edit'),
        ];
    }
}
