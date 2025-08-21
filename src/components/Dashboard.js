'use client'

import { useState, useEffect } from 'react'
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Chip,
  Stack,
  Tooltip,
  IconButton,
  Alert
} from '@mui/material'
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Assessment as AssessmentIcon,
  AttachMoney as MoneyIcon,
  Casino as CasinoIcon,
  Timer as TimerIcon,
  Refresh as RefreshIcon,
  Info as InfoIcon
} from '@mui/icons-material'

const StatCard = ({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  color = 'primary', 
  trend = null,
  tooltip = '',
  loading = false 
}) => {
  return (
    <Card sx={{ 
      height: '100%',
      background: `linear-gradient(135deg, ${color === 'success' ? '#1b5e20' : color === 'error' ? '#b71c1c' : '#1565c0'} 0%, ${color === 'success' ? '#2e7d32' : color === 'error' ? '#d32f2f' : '#1976d2'} 100%)`,
      color: 'white',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Box>
            <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>
              {title}
            </Typography>
            {tooltip && (
              <Tooltip title={tooltip} arrow>
                <IconButton size="small" sx={{ ml: 0.5, color: 'inherit', opacity: 0.7 }}>
                  <InfoIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Box>
          <Box sx={{ 
            backgroundColor: 'rgba(255,255,255,0.2)', 
            borderRadius: '50%', 
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Icon sx={{ fontSize: '1.5rem' }} />
          </Box>
        </Box>

        {loading ? (
          <LinearProgress sx={{ mb: 2, backgroundColor: 'rgba(255,255,255,0.3)' }} />
        ) : (
          <>
            <Typography variant="h4" fontWeight="bold" sx={{ mb: 1, wordBreak: 'break-all' }}>
              {value}
            </Typography>
            
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {subtitle}
              </Typography>
              {trend && (
                <Chip 
                  label={trend.label}
                  icon={trend.positive ? <TrendingUpIcon /> : <TrendingDownIcon />}
                  size="small"
                  sx={{
                    backgroundColor: trend.positive ? 'rgba(76, 175, 80, 0.3)' : 'rgba(244, 67, 54, 0.3)',
                    color: 'white',
                    fontSize: '0.75rem'
                  }}
                />
              )}
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  )
}

const PerformanceIndicator = ({ title, percentage, color = 'primary' }) => {
  return (
    <Box sx={{ mb: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>
        <Typography variant="body2" fontWeight="bold">
          {percentage.toFixed(1)}%
        </Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={Math.min(percentage, 100)}
        sx={{
          height: 8,
          borderRadius: 4,
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          '& .MuiLinearProgress-bar': {
            borderRadius: 4,
            backgroundColor: color === 'success' ? '#4caf50' : color === 'error' ? '#f44336' : '#2196f3'
          }
        }}
      />
    </Box>
  )
}

export default function Dashboard({ stats, period = 'month', onRefresh, loading = false }) {
  const [refreshing, setRefreshing] = useState(false)
  
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value || 0)
  }

  const formatPercentage = (value) => {
    return `${(value || 0).toFixed(1)}%`
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await onRefresh()
    } finally {
      setRefreshing(false)
    }
  }

  const getPeriodLabel = (period) => {
    switch (period) {
      case 'today': return 'Hoje'
      case 'week': return 'Esta Semana'
      case 'month': return 'Este Mês'
      case 'year': return 'Este Ano'
      default: return 'Histórico Completo'
    }
  }

  // Calculate additional metrics
  const roi = stats?.totalWagered > 0 ? ((stats.totalProfit / stats.totalWagered) * 100) : 0
  const avgBetSize = stats?.totalBets > 0 ? (stats.totalWagered / stats.totalBets) : 0

  // Determine profit color and trend
  const profitColor = (stats?.totalProfit || 0) >= 0 ? 'success' : 'error'
  const profitTrend = {
    positive: (stats?.totalProfit || 0) >= 0,
    label: (stats?.totalProfit || 0) >= 0 ? '+' + formatPercentage(Math.abs(roi)) : '-' + formatPercentage(Math.abs(roi))
  }

  return (
    <Box sx={{ mb: 4 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" fontWeight="bold" sx={{ color: 'primary.main' }}>
          📊 Dashboard - {getPeriodLabel(period)}
        </Typography>
        <Tooltip title="Atualizar dados" arrow>
          <IconButton 
            onClick={handleRefresh} 
            disabled={refreshing || loading}
            sx={{ color: 'primary.main' }}
          >
            <RefreshIcon sx={{ 
              animation: (refreshing || loading) ? 'spin 1s linear infinite' : 'none',
              '@keyframes spin': {
                '0%': { transform: 'rotate(0deg)' },
                '100%': { transform: 'rotate(360deg)' }
              }
            }} />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Quick Stats Alert */}
      {stats?.totalBets > 0 && (
        <Alert 
          severity={profitColor}
          sx={{ mb: 3, fontSize: '1.1rem', fontWeight: 'bold' }}
          icon={profitColor === 'success' ? <TrendingUpIcon /> : <TrendingDownIcon />}
        >
          {profitColor === 'success' ? '🎉 ' : '⚠️ '}
          {stats.totalBets} apostas • ROI: {formatPercentage(roi)}
        </Alert>
      )}

      {/* Main Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Lucro/Prejuízo Geral"
            value={formatCurrency(stats?.totalProfit)}
            subtitle={`ROI: ${formatPercentage(roi)}`}
            icon={MoneyIcon}
            color={profitColor}
            trend={profitTrend}
            tooltip="Diferença entre retornos e valores apostados"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total de Apostas"
            value={stats?.totalBets || 0}
            subtitle={(() => {
              const wins = stats?.winningBets || 0;
              const losses = stats?.losingBets || 0;
              const parts = [];
              if (wins > 0) parts.push(`${wins} ganhas`);
              if (losses > 0) parts.push(`${losses} perdidas`);
              return parts.length > 0 ? parts.join(' • ') : 'Aguardando apostas';
            })()}
            icon={CasinoIcon}
            color="primary"
            tooltip="Número total de apostas realizadas no período"
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title={`Lucro/Prejuízo ${getPeriodLabel(period)}`}
            value={formatCurrency(stats?.totalProfit)}
            subtitle={`ROI: ${formatPercentage(roi)}`}
            icon={TimerIcon}
            color={profitColor}
            tooltip={`Lucro/Prejuízo específico do período: ${getPeriodLabel(period)}`}
            loading={loading}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Valor Total Apostado"
            value={formatCurrency(stats?.totalWagered)}
            subtitle={`${getPeriodLabel(period)}`}
            icon={AssessmentIcon}
            color="warning"
            tooltip="Soma de todos os valores apostados"
            loading={loading}
          />
        </Grid>
      </Grid>



      {/* Empty State */}
      {stats?.totalBets === 0 && !loading && (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <CasinoIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Nenhuma aposta registrada ainda
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Adicione sua primeira aposta para ver as estatísticas aqui
          </Typography>
        </Card>
      )}
    </Box>
  )
}