'use client';

import React from 'react';
import { AuthPageLayout, AuthScreenProps } from './AuthPageLayout';

export const SignupPage: React.FC<Omit<AuthScreenProps, 'mode'>> = (props) => (
  <AuthPageLayout mode="signup" {...props} />
);
