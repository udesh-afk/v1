<?php

namespace App\Filament\CampusManager\Resources\StudentResource\Pages;

use App\Filament\CampusManager\Resources\StudentResource;
use Filament\Actions;
use Filament\Resources\Pages\ViewRecord;
use Filament\Infolists;
use Filament\Infolists\Infolist;

class ViewStudent extends ViewRecord
{
    protected static string $resource = StudentResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\EditAction::make(),
        ];
    }

    public function infolist(Infolist $infolist): Infolist
    {
        return $infolist
            ->schema([
                Infolists\Components\Section::make('Student Information')
                    ->columns(3)
                    ->schema([
                        Infolists\Components\TextEntry::make('student_uid')
                            ->label('Student UID'),
                        Infolists\Components\TextEntry::make('roll_no')
                            ->label('Roll Number'),
                        Infolists\Components\TextEntry::make('map_student_id')
                            ->label('MAP Student ID'),
                        Infolists\Components\TextEntry::make('user.name')
                            ->label('Name'),
                        Infolists\Components\TextEntry::make('user.email')
                            ->label('Email'),
                        Infolists\Components\TextEntry::make('user.phone')
                            ->label('Phone'),
                        Infolists\Components\TextEntry::make('user.gender')
                            ->label('Gender')
                            ->badge(),
                        Infolists\Components\TextEntry::make('user.dob')
                            ->label('Date of Birth')
                            ->date('d M Y'),
                        Infolists\Components\TextEntry::make('user.is_active')
                            ->label('Status')
                            ->badge()
                            ->formatStateUsing(fn (bool $state): string => $state ? 'Active' : 'Inactive')
                            ->color(fn (bool $state): string => $state ? 'success' : 'gray'),
                    ]),

                Infolists\Components\Section::make('Academic Details')
                    ->columns(3)
                    ->schema([
                        Infolists\Components\TextEntry::make('program')
                            ->label('Program'),
                        Infolists\Components\TextEntry::make('year_of_study')
                            ->label('Year of Study')
                            ->badge(),
                        Infolists\Components\TextEntry::make('admission_year')
                            ->label('Admission Year'),
                        Infolists\Components\TextEntry::make('hostel.name')
                            ->label('Hostel'),
                    ]),

                Infolists\Components\Section::make('Guardian Information')
                    ->columns(2)
                    ->schema([
                        Infolists\Components\TextEntry::make('guardian.name')
                            ->label('Guardian Name'),
                        Infolists\Components\TextEntry::make('guardian.phone')
                            ->label('Guardian Phone'),
                        Infolists\Components\TextEntry::make('guardian.email')
                            ->label('Guardian Email'),
                        Infolists\Components\TextEntry::make('guardian.relation')
                            ->label('Relation'),
                    ])
                    ->hidden(fn ($record) => empty($record->guardian)),

                Infolists\Components\Section::make('Address')
                    ->schema([
                        Infolists\Components\TextEntry::make('correspondence_address.street')
                            ->label('Street'),
                        Infolists\Components\TextEntry::make('correspondence_address.city')
                            ->label('City'),
                        Infolists\Components\TextEntry::make('correspondence_address.state')
                            ->label('State'),
                        Infolists\Components\TextEntry::make('correspondence_address.pincode')
                            ->label('Pincode'),
                    ])
                    ->columns(4)
                    ->hidden(fn ($record) => empty($record->correspondence_address)),

                Infolists\Components\Section::make('System Information')
                    ->columns(3)
                    ->schema([
                        Infolists\Components\TextEntry::make('created_at')
                            ->label('Created')
                            ->dateTime('d M Y H:i'),
                        Infolists\Components\TextEntry::make('updated_at')
                            ->label('Updated')
                            ->dateTime('d M Y H:i'),
                    ]),
            ]);
    }
}

