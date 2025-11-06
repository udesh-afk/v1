import { apiService } from './api.service';
import { APP_CONFIG } from '../config/app.config';
import { Alert } from 'react-native';

export interface StepUpOtpContext {
  action: string; // e.g., 'approve_gate_pass', 'mark_as_paid', 'reveal_pii'
  resource_type?: string; // e.g., 'gate_pass', 'payment', 'medical_record'
  resource_id?: string | number;
  metadata?: Record<string, any>;
}

export interface StepUpOtpResponse {
  success: boolean;
  message: string;
  session_token?: string;
  expires_at?: string;
}

class StepUpOtpService {
  private activeSession: {
    token: string;
    expires_at: Date;
  } | null = null;

  /**
   * Request step-up OTP for sensitive action
   */
  async requestStepUpOtp(context: StepUpOtpContext): Promise<boolean> {
    try {
      const response = await apiService.post<StepUpOtpResponse>(
        APP_CONFIG.ENDPOINTS.STEPUP_OTP_REQUEST,
        context
      );

      if (response.success) {
        return true;
      }
      
      throw new Error(response.message || 'Failed to send step-up OTP');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to request step-up OTP';
      throw new Error(errorMessage);
    }
  }

  /**
   * Verify step-up OTP code
   */
  async verifyStepUpOtp(otp: string, context: StepUpOtpContext): Promise<string> {
    try {
      const response = await apiService.post<StepUpOtpResponse>(
        APP_CONFIG.ENDPOINTS.STEPUP_OTP_VERIFY,
        {
          otp,
          ...context,
        }
      );

      if (response.success && response.session_token && response.expires_at) {
        // Store session token for subsequent sensitive actions
        this.activeSession = {
          token: response.session_token,
          expires_at: new Date(response.expires_at),
        };

        return response.session_token;
      }
      
      throw new Error(response.message || 'Invalid OTP');
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to verify OTP';
      throw new Error(errorMessage);
    }
  }

  /**
   * Check if there's an active step-up session
   */
  hasActiveSession(): boolean {
    if (!this.activeSession) {
      return false;
    }

    // Check if session is expired
    if (new Date() >= this.activeSession.expires_at) {
      this.clearSession();
      return false;
    }

    return true;
  }

  /**
   * Get active session token (if valid)
   */
  getSessionToken(): string | null {
    if (this.hasActiveSession()) {
      return this.activeSession!.token;
    }
    return null;
  }

  /**
   * Clear active session
   */
  clearSession(): void {
    this.activeSession = null;
  }

  /**
   * Perform step-up flow with UI prompts
   * Returns true if user completes verification, false if cancelled
   */
  async performStepUpFlow(context: StepUpOtpContext): Promise<boolean> {
    return new Promise((resolve) => {
      // Check for existing active session
      if (this.hasActiveSession()) {
        resolve(true);
        return;
      }

      // Request OTP
      this.requestStepUpOtp(context)
        .then(() => {
          // Show OTP input dialog
          this.showOtpInputDialog(context, resolve);
        })
        .catch((error) => {
          Alert.alert(
            'Verification Required',
            `Failed to send verification code: ${error.message}`,
            [{ text: 'OK', onPress: () => resolve(false) }]
          );
        });
    });
  }

  /**
   * Show OTP input dialog
   */
  private showOtpInputDialog(
    context: StepUpOtpContext,
    callback: (success: boolean) => void
  ): void {
    Alert.prompt(
      'Security Verification',
      `Enter the verification code sent to your phone to ${this.getActionLabel(context.action)}.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => callback(false),
        },
        {
          text: 'Verify',
          onPress: (otp) => {
            if (!otp || otp.length < 4) {
              Alert.alert('Invalid Code', 'Please enter a valid verification code');
              callback(false);
              return;
            }

            this.verifyStepUpOtp(otp, context)
              .then(() => {
                callback(true);
              })
              .catch((error) => {
                Alert.alert(
                  'Verification Failed',
                  error.message,
                  [
                    {
                      text: 'Try Again',
                      onPress: () => this.showOtpInputDialog(context, callback),
                    },
                    {
                      text: 'Cancel',
                      style: 'cancel',
                      onPress: () => callback(false),
                    },
                  ]
                );
              });
          },
        },
      ],
      'plain-text',
      '',
      'number-pad'
    );
  }

  /**
   * Get human-readable action label
   */
  private getActionLabel(action: string): string {
    const labels: Record<string, string> = {
      approve_gate_pass: 'approve this gate pass',
      reject_gate_pass: 'reject this gate pass',
      bulk_approve_gate_passes: 'approve these gate passes',
      bulk_reject_gate_passes: 'reject these gate passes',
      mark_as_paid: 'mark payment as received',
      reveal_pii: 'view sensitive information',
      reveal_medical: 'view medical information',
      approve_outpass: 'approve this outpass',
      emergency_action: 'perform this emergency action',
    };

    return labels[action] || 'perform this action';
  }

  /**
   * Execute a sensitive action with automatic step-up if needed
   */
  async executeSensitiveAction<T>(
    context: StepUpOtpContext,
    action: () => Promise<T>
  ): Promise<T> {
    // Check if step-up already done
    if (!this.hasActiveSession()) {
      const verified = await this.performStepUpFlow(context);
      if (!verified) {
        throw new Error('User cancelled verification');
      }
    }

    // Execute the action
    try {
      const result = await action();
      return result;
    } catch (error) {
      // If 403 or session expired, clear and retry
      if ((error as any).response?.status === 403) {
        this.clearSession();
        throw new Error('Session expired. Please try again.');
      }
      throw error;
    }
  }
}

export const stepUpOtpService = new StepUpOtpService();

