import { useState } from 'react';
// @mui
import LoadingButton from '@mui/lab/LoadingButton';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';
// routes
import { useSearchParams, useRouter } from 'src/routes/hook';
// config
// hooks
import { useBoolean } from 'src/hooks/use-boolean';
// auth
import { useAuthContext } from 'src/auth/hooks';
// components
import Iconify from 'src/components/iconify';
import FormProvider from 'src/components/hook-form';
import { TextField } from '@mui/material';
import { useSnackbar } from 'src/components/snackbar'

// ----------------------------------------------------------------------

export default function JwtLoginView() {

  const router = useRouter();
  const { login } = useAuthContext();

  const [errorMsg, setErrorMsg] = useState('');
  const searchParams = useSearchParams();


  // State for login state
  const [loginState, setLoginState] = useState({
    email: 'swapnil@meridianls.co.in',
    password: 'Swapnil@1',
    emailErr: false,
    passErr: false
  });
  const { enqueueSnackbar } = useSnackbar();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const password = useBoolean();

  const handleLogin = async () => {

    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+(\.[a-zA-Z0-9.-]+)?\.[a-zA-Z]{2,4}$/;
    if (loginState.email.length === 0 || !re.test(loginState.email)) {
      setLoginState((prev) => ({ ...prev, emailErr: true }));
      return;
    };

    setLoginState((prev) => ({ ...prev, emailErr: false }));


    if (loginState.password.length === 0) {
      setLoginState((prev) => ({ ...prev, passErr: true }));
      return;
    };

    setLoginState((prev) => ({ ...prev, passErr: false }));

    try {
      setIsSubmitting(true);
      await login(loginState.email, loginState.password);

      setIsSubmitting(false);

      // Go TO DASHBOARD
      router.push('/dashboard');
    } catch (error) {
      setIsSubmitting(false);
      enqueueSnackbar(error.error, { variant: "error" })
    }
  };

  const renderHead = (
    <Stack spacing={2} sx={{ mb: 5 }}>
      <Typography variant="h4">Sign in to Meridian Logistics</Typography>
    </Stack>
  );

  const renderForm = (
    <Stack spacing={2.5}>
      {!!errorMsg && <Alert severity="error">{errorMsg}</Alert>}

      <TextField
        name="email"
        label="Email address"
        value={loginState.email}
        onChange={(e) => {
          setLoginState((prev) => ({ ...prev, email: e.target.value, emailErr: false }));
        }}
        error={loginState.emailErr}
        helperText={loginState.emailErr ? 'Please enter valid email!' : null}
      />

      <TextField
        name="password"
        label="Password"
        type={password.value ? 'text' : 'password'}
        value={loginState.password}
        onChange={(e) => {
          setLoginState((prev) => ({ ...prev, password: e.target.value, passErr: false }))
        }}
        error={loginState.passErr}
        helperText={loginState.passErr ? 'Please enter valid password!' : null}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={password.onToggle} edge="end">
                <Iconify icon={password.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />

      <LoadingButton
        fullWidth
        color="inherit"
        size="large"
        variant="contained"
        loading={isSubmitting}
        onClick={handleLogin}
      >
        Login
      </LoadingButton>
    </Stack>
  );

  return (
    <FormProvider>
      {renderHead}

      {/* <Alert severity="info" sx={{ mb: 3 }}>
        Use email : <strong>demo@minimals.cc</strong> / password :<strong> demo1234</strong>
      </Alert> */}

      {renderForm}
    </FormProvider>
  );
}
