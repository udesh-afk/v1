<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Campus Manager Login - {{ tenant('name') ?? 'MAP HMS' }}</title>

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.bunny.net">
    <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

    <!-- Scripts -->
    @vite(['resources/css/app.css', 'resources/js/app.js'])

    <!-- Styles -->
    <style>
        body {
            font-family: 'Figtree', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0;
        }

        .login-container {
            background: white;
            border-radius: 12px;
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
            padding: 2rem;
            width: 100%;
            max-width: 400px;
        }

        .logo {
            text-align: center;
            margin-bottom: 2rem;
        }

        .logo h1 {
            color: #1f2937;
            font-size: 1.5rem;
            font-weight: 600;
            margin: 0;
        }

        .logo p {
            color: #6b7280;
            font-size: 0.875rem;
            margin: 0.5rem 0 0 0;
        }

        .form-group {
            margin-bottom: 1.5rem;
        }

        .form-label {
            display: block;
            color: #374151;
            font-size: 0.875rem;
            font-weight: 500;
            margin-bottom: 0.5rem;
        }

        .form-input {
            width: 100%;
            padding: 0.75rem;
            border: 1px solid #d1d5db;
            border-radius: 6px;
            font-size: 1rem;
            transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
        }

        .form-input:focus {
            outline: none;
            border-color: #3b82f6;
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .form-input.error {
            border-color: #ef4444;
        }

        .error-message {
            color: #ef4444;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }

        .success-message {
            color: #10b981;
            font-size: 0.875rem;
            margin-top: 0.25rem;
        }

        .btn {
            width: 100%;
            padding: 0.75rem;
            background: #3b82f6;
            color: white;
            border: none;
            border-radius: 6px;
            font-size: 1rem;
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.15s ease-in-out;
        }

        .btn:hover {
            background: #2563eb;
        }

        .btn:disabled {
            background: #9ca3af;
            cursor: not-allowed;
        }

        .btn.secondary {
            background: #6b7280;
        }

        .btn.secondary:hover {
            background: #4b5563;
        }

        .text-center {
            text-align: center;
        }

        .mt-4 {
            margin-top: 1rem;
        }
    </style>
</head>
<body>
    <div class="login-container">
        <div class="logo">
            <h1>{{ tenant('name') ?? 'MAP HMS' }}</h1>
            <p>Campus Manager Login</p>
        </div>

        <form method="POST" action="{{ route('campus-manager.simple-login') }}">
            @csrf

            @if($errors->any())
                @foreach($errors->all() as $error)
                    <div class="error-message">{{ $error }}</div>
                @endforeach
            @endif

            @if(session('message'))
                <div class="success-message">{{ session('message') }}</div>
            @endif

            <div class="form-group">
                <label class="form-label" for="phone">Phone Number</label>
                <input
                    type="tel"
                    id="phone"
                    name="phone"
                    class="form-input @error('phone') error @enderror"
                    value="{{ old('phone', session('phone')) }}"
                    placeholder="+1234567890"
                    required
                >
                @error('phone')
                    <div class="error-message">{{ $message }}</div>
                @enderror
            </div>

            @if(old('otp_sent', session('otp_sent')))
                <div class="form-group">
                    <label class="form-label" for="otp">OTP</label>
                    <input
                        type="text"
                        id="otp"
                        name="otp"
                        class="form-input @error('otp') error @enderror"
                        placeholder="123456"
                        maxlength="6"
                        required
                    >
                    @error('otp')
                        <div class="error-message">{{ $message }}</div>
                    @enderror
                </div>

                <input type="hidden" name="otp_sent" value="1">
            @endif

            <button type="submit" class="btn">
                @if(old('otp_sent', session('otp_sent')))
                    Verify OTP
                @else
                    Send OTP
                @endif
            </button>

            @if(old('otp_sent', session('otp_sent')))
                <button type="submit" formaction="{{ route('campus-manager.simple-login') }}" class="btn secondary mt-4" formmethod="POST">
                    @csrf
                    <input type="hidden" name="phone" value="{{ old('phone', session('phone')) }}">
                    Resend OTP
                </button>
            @endif
        </form>
    </div>
</body>
</html>







