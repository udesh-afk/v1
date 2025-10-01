<?php

namespace Database\Factories\Domain\Tickets\Models;

use App\Domain\Tickets\Models\Ticket;
use App\Models\Hostel;
use App\Models\Student;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class TicketFactory extends Factory
{
    protected $model = Ticket::class;

    public function definition(): array
    {
        $categories = ['housekeeping', 'maintenance', 'security', 'laundry', 'other'];
        $priorities = ['low', 'medium', 'high'];
        $statuses = ['open', 'in_progress', 'on_hold', 'resolved', 'closed'];

        return [
            'tenant_id' => Tenant::factory(),
            'hostel_id' => Hostel::factory(),
            'category' => $this->faker->randomElement($categories),
            'priority' => $this->faker->randomElement($priorities),
            'status' => $this->faker->randomElement($statuses),
            'reporter_student_id' => null,
            'reporter_user_id' => null,
            'assignee_user_id' => null,
            'title' => $this->faker->sentence(6),
            'description' => $this->faker->paragraphs(3, true),
            'photos' => null,
            'sla_due_at' => $this->faker->dateTimeBetween('now', '+4 hours'),
            'closed_at' => null,
            'created_by_user_id' => User::factory(),
            'updated_by_user_id' => null,
        ];
    }

    public function open(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'open',
            'closed_at' => null,
        ]);
    }

    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'in_progress',
            'closed_at' => null,
        ]);
    }

    public function resolved(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'resolved',
            'closed_at' => $this->faker->dateTimeBetween('-1 day', 'now'),
        ]);
    }

    public function closed(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'closed',
            'closed_at' => $this->faker->dateTimeBetween('-1 day', 'now'),
        ]);
    }

    public function highPriority(): static
    {
        return $this->state(fn (array $attributes) => [
            'priority' => 'high',
        ]);
    }

    public function housekeeping(): static
    {
        return $this->state(fn (array $attributes) => [
            'category' => 'housekeeping',
        ]);
    }

    public function maintenance(): static
    {
        return $this->state(fn (array $attributes) => [
            'category' => 'maintenance',
        ]);
    }

    public function security(): static
    {
        return $this->state(fn (array $attributes) => [
            'category' => 'security',
        ]);
    }

    public function withStudentReporter(): static
    {
        return $this->state(function (array $attributes) {
            $student = Student::factory()->create();
            return [
                'reporter_student_id' => $student->id,
                'reporter_user_id' => null,
            ];
        });
    }

    public function withStaffReporter(): static
    {
        return $this->state(function (array $attributes) {
            $user = User::factory()->create();
            return [
                'reporter_student_id' => null,
                'reporter_user_id' => $user->id,
            ];
        });
    }

    public function withAssignee(): static
    {
        return $this->state(function (array $attributes) {
            $user = User::factory()->create();
            return [
                'assignee_user_id' => $user->id,
            ];
        });
    }

    public function breached(): static
    {
        return $this->state(fn (array $attributes) => [
            'sla_due_at' => $this->faker->dateTimeBetween('-2 days', '-1 hour'),
        ]);
    }

    public function withinSla(): static
    {
        return $this->state(fn (array $attributes) => [
            'sla_due_at' => $this->faker->dateTimeBetween('now', '+4 hours'),
        ]);
    }
}
