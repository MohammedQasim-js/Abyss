import { NextRequest, NextResponse } from 'next/server';
import {
  buildAuthCallbackErrorPath,
  parseAuthCallbackUrl,
} from '@/lib/supabase/auth-callback';
import { mapAuthCallbackErrorCode } from '@/lib/supabase/auth-errors';
import { createSupabaseServerClient } from '@/lib/supabase/server';

/**
 * Handles Supabase PKCE/OTP auth callbacks (email confirmation, magic link,
 * password recovery). Enforces safe relative redirect paths to prevent
 * open-redirect attacks and never redirects as authenticated without verifying
 * a real session.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const params = parseAuthCallbackUrl(url);

  // A relative Location resolves against the public origin at the browser/CDN
  // instead of request.url, which standalone builds construct from the internal
  // bind address (0.0.0.0) rather than the public Host header.
  const redirectTo = (path: string) =>
    new NextResponse(null, { status: 307, headers: { Location: path } });

  if (params.errorCode) {
    return redirectTo(
      buildAuthCallbackErrorPath(
        params,
        mapAuthCallbackErrorCode(params.errorCode)
      )
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return redirectTo(buildAuthCallbackErrorPath(params, 'not_configured'));
  }

  if (params.code) {
    const { data, error } = await supabase.auth.exchangeCodeForSession(params.code);
    if (error || !data.session) {
      const errorCode =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : null;
      return redirectTo(
        buildAuthCallbackErrorPath(
          params,
          mapAuthCallbackErrorCode(errorCode)
        )
      );
    }
    return redirectTo(params.nextPath);
  }

  if (params.tokenHash) {
    if (!params.otpType) {
      return redirectTo(buildAuthCallbackErrorPath(params, 'invalid_link'));
    }
    const { data, error } = await supabase.auth.verifyOtp({
      type: params.otpType,
      token_hash: params.tokenHash,
    });
    if (error || !data.session) {
      const errorCode =
        error && typeof error === 'object' && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : null;
      return redirectTo(
        buildAuthCallbackErrorPath(
          params,
          mapAuthCallbackErrorCode(errorCode)
        )
      );
    }
    return redirectTo(params.nextPath);
  }

  return redirectTo(buildAuthCallbackErrorPath(params, 'invalid_link'));
}
