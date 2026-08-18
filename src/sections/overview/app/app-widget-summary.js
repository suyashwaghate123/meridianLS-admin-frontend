import PropTypes from 'prop-types';
// @mui
import { alpha, useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CircularProgress from '@mui/material/CircularProgress';
// utils
import { fNumber } from 'src/utils/format-number';
// components
import Iconify from 'src/components/iconify';
import Chart, { useChart } from 'src/components/chart';

// ----------------------------------------------------------------------

export default function AppWidgetSummary({
  title,
  total,
  icon = 'solar:chart-2-bold-duotone',
  color = 'primary',
  chart,
  sx,
  ...other
}) {
  const theme = useTheme();

  const chartColor = theme.palette[color]?.main || theme.palette.primary.main;

  const chartOptions = useChart({
    colors: [chartColor],
    chart: { sparkline: { enabled: true } },
    stroke: { width: 2 },
    fill: {
      type: 'gradient',
      gradient: {
        colorStops: [
          { offset: 0, color: chartColor, opacity: 0.4 },
          { offset: 100, color: chartColor, opacity: 0 },
        ],
      },
    },
    tooltip: {
      marker: { show: false },
      y: {
        formatter: (value) => fNumber(value),
        title: { formatter: () => '' },
      },
    },
  });

  return (
    <Card
      sx={{
        p: 3,
        display: 'flex',
        alignItems: 'center',
        transition: (t) => t.transitions.create(['box-shadow', 'transform']),
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: (t) => t.customShadows[color] || t.customShadows.card,
        },
        ...sx,
      }}
      {...other}
    >
      <Stack
        alignItems="center"
        justifyContent="center"
        sx={{
          width: 48,
          height: 48,
          flexShrink: 0,
          borderRadius: '50%',
          color: `${color}.dark`,
          bgcolor: (t) => alpha(t.palette[color].main, 0.16),
        }}
      >
        <Iconify icon={icon} width={26} />
      </Stack>

      <Box sx={{ flexGrow: 1, minWidth: 0, ml: 2 }}>
        <Typography
          variant="subtitle2"
          sx={{
            color: 'text.secondary',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {title}
        </Typography>

        {total !== null && total !== undefined ? (
          <Typography variant="h4" sx={{ mt: 0.5 }}>
            {fNumber(total)}
          </Typography>
        ) : (
          <CircularProgress color={color} size={22} thickness={4} sx={{ mt: 1 }} />
        )}
      </Box>

      {chart?.series && (
        <Chart
          type="area"
          series={[{ data: chart.series }]}
          options={chartOptions}
          width={72}
          height={48}
        />
      )}
    </Card>
  );
}

AppWidgetSummary.propTypes = {
  chart: PropTypes.object,
  color: PropTypes.oneOf(['primary', 'secondary', 'info', 'success', 'warning', 'error']),
  sx: PropTypes.object,
  icon: PropTypes.oneOfType([PropTypes.element, PropTypes.string]),
  title: PropTypes.string,
  total: PropTypes.number,
};
