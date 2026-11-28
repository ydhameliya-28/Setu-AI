'use client';

import React from 'react';
import { AuthPageLayout, AuthScreenProps } from './AuthPageLayout';

export const LoginPage: React.FC<Omit<AuthScreenProps, 'mode'>> = (props) => (
  <AuthPageLayout mode="login" {...props} />
);
