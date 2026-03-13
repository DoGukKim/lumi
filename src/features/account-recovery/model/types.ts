export interface RecoveryResult {
  status: 'recovered' | 'no_match' | 'ambiguous' | 'already_registered' | 'error';
  old_user_id?: string;
}
