'use client'

import React, { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { z } from 'zod'
import {
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Box,
  Grid,
  Stack,
  Alert,
  Chip,
  FormHelperText,
  ToggleButton,
  ToggleButtonGroup
} from '@mui/material'
import { Add as AddIcon, Save as SaveIcon } from '@mui/icons-material'
import { toast } from 'react-hot-toast'
import { BETTING_HOUSES } from '../constants/bettingHouses'

// Validation schema
const betSchema = z.object({
  date: z.string().min(1, "Data é obrigatória"),
  amount: z.number().positive("Valor deve ser maior que zero").max(100000, "Valor muito alto"),
  return: z.number().nonnegative("Retorno não pode ser negativo").max(1000000, "Retorno muito alto"),
  house: z.string().min(1, "Casa de aposta é obrigatória"),
  description: z.string().optional(),
  betType: z.enum(['giros-gratis', 'surebet', 'vicio', 'superodd', 'dnc', 'bingo', 'gastos'], {
    errorMap: () => ({ message: "Tipo de aposta inválido" })
  }),
  status: z.enum(['completed', 'pending'], {
    errorMap: () => ({ message: "Status inválido" })
  })
})

const BET_TYPES = {
  'giros-gratis': { label: 'Giros grátis', icon: '🎰', color: 'primary' },
  'surebet': { label: 'Surebet', icon: '💎', color: 'success' },
  'vicio': { label: 'Vicio', icon: '🔥', color: 'error' },
  'superodd': { label: 'Superodd', icon: '⚡', color: 'warning' },
  'dnc': { label: 'DNC', icon: '🎯', color: 'info' },
  'bingo': { label: 'Bingo', icon: '🎲', color: 'secondary' },
  'gastos': { label: 'Gastos', icon: '💸', color: 'error' }
}

const STATUS_OPTIONS = {
  'completed': { label: 'Finalizada', color: 'success' },
  'pending': { label: 'Pendente', color: 'warning' }
}

export default function BetForm({ onSubmit, isMobile = false }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [profitCalculated, setProfitCalculated] = useState(null)

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      amount: '',
      return: '',
      house: '',
      description: '',
      betType: 'giros-gratis',
      status: 'pending'
    }
  })

  const watchedAmount = watch('amount')
  const watchedReturn = watch('return')
  const watchedBetType = watch('betType')

  // Calculate profit/loss in real-time
  React.useEffect(() => {
    if (watchedAmount && watchedReturn) {
      const amount = parseFloat(watchedAmount)
      const returnAmount = parseFloat(watchedReturn)
      if (!isNaN(amount) && !isNaN(returnAmount)) {
        const profit = returnAmount - amount
        setProfitCalculated(profit)
      } else {
        setProfitCalculated(null)
      }
    } else {
      setProfitCalculated(null)
    }
  }, [watchedAmount, watchedReturn])

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value)
  }

  const onFormSubmit = async (data) => {
    try {
      setIsSubmitting(true)
      
      // Parse and validate data
      const validatedData = betSchema.parse({
        ...data,
        amount: parseFloat(data.amount),
        return: parseFloat(data.return)
      })

      await onSubmit(validatedData)
      
      reset()
      setProfitCalculated(null)
      
      toast.success('Aposta adicionada com sucesso!')
    } catch (error) {
      console.error('Form submission error:', error)
      if (error instanceof z.ZodError) {
        error.errors.forEach(err => {
          toast.error(`${err.path.join('.')}: ${err.message}`)
        })
      } else {
        toast.error('Erro ao salvar aposta. Tente novamente.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card sx={{ mb: 3, border: '2px solid', borderColor: 'primary.main' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom sx={{ textAlign: 'center', mb: 3 }}>
          ➕ Adicionar Nova Aposta
        </Typography>
        
        <form onSubmit={handleSubmit(onFormSubmit)}>
          {/* Mobile optimized layout */}
          <Box sx={{ display: { xs: 'block', md: 'none' } }}>
            <Stack spacing={3}>
              {/* Date and Status */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Controller
                    name="date"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Data"
                        type="date"
                        size="small"
                        error={!!errors.date}
                        helperText={errors.date?.message}
                        InputLabelProps={{ shrink: true }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <FormControl fullWidth size="small" error={!!errors.status}>
                        <InputLabel>Status</InputLabel>
                        <Select {...field} label="Status">
                          {Object.entries(STATUS_OPTIONS).map(([key, value]) => (
                            <MenuItem key={key} value={key}>
                              <Chip 
                                label={value.label} 
                                size="small" 
                                color={value.color}
                                variant="outlined"
                              />
                            </MenuItem>
                          ))}
                        </Select>
                        {errors.status && (
                          <FormHelperText>{errors.status.message}</FormHelperText>
                        )}
                      </FormControl>
                    )}
                  />
                </Grid>
              </Grid>

              {/* Bet Type */}
              <Controller
                name="betType"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.betType}>
                    <Typography variant="subtitle2" gutterBottom>
                      Tipo de Aposta
                    </Typography>
                    <ToggleButtonGroup
                      {...field}
                      exclusive
                      size="small"
                      sx={{ display: 'flex', flexWrap: 'wrap' }}
                    >
                      {Object.entries(BET_TYPES).map(([key, type]) => (
                        <ToggleButton key={key} value={key} sx={{ flex: '1 1 45%', m: 0.5 }}>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <span>{type.icon}</span>
                            <Typography variant="caption">{type.label}</Typography>
                          </Stack>
                        </ToggleButton>
                      ))}
                    </ToggleButtonGroup>
                    {errors.betType && (
                      <FormHelperText>{errors.betType.message}</FormHelperText>
                    )}
                  </FormControl>
                )}
              />

              {/* Amount and Return */}
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Controller
                    name="amount"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Valor Apostado (R$)"
                        type="number"
                        size="small"
                        error={!!errors.amount}
                        helperText={errors.amount?.message}
                        inputProps={{ min: 0, step: 0.01 }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6}>
                  <Controller
                    name="return"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Retorno (R$)"
                        type="number"
                        size="small"
                        error={!!errors.return}
                        helperText={errors.return?.message}
                        inputProps={{ min: 0, step: 0.01 }}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {/* Profit/Loss Preview */}
              {profitCalculated !== null && (
                <Alert 
                  severity={profitCalculated >= 0 ? 'success' : 'error'}
                  sx={{ fontSize: '1.1rem', fontWeight: 'bold' }}
                >
                  {profitCalculated >= 0 ? '💰' : '📉'} 
                  {profitCalculated >= 0 ? ' Lucro: ' : ' Prejuízo: '}
                  {formatCurrency(Math.abs(profitCalculated))}
                </Alert>
              )}

              {/* Betting House - Improved with quick select buttons */}
              <Controller
                name="house"
                control={control}
                render={({ field }) => (
                  <FormControl fullWidth error={!!errors.house}>
                    <Typography variant="subtitle2" gutterBottom>
                      🏠 Casa de Aposta
                    </Typography>
                    
                    {/* Quick selection buttons for popular houses */}
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                        Casas populares:
                      </Typography>
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        {['BRX Bet', 'Betano', 'PixBet', 'Bet365', 'KTO'].map((house) => (
                          <Button
                            key={house}
                            variant={field.value === house ? "contained" : "outlined"}
                            size="small"
                            onClick={() => field.onChange(house)}
                            sx={{ 
                              minWidth: 'auto',
                              px: 2,
                              py: 0.5,
                              fontSize: '0.75rem',
                              textTransform: 'none'
                            }}
                          >
                            {house}
                          </Button>
                        ))}
                      </Stack>
                    </Box>

                    {/* Full dropdown for all houses */}
                    <TextField
                      {...field}
                      select
                      fullWidth
                      size="small"
                      label="Ou escolha da lista completa"
                      error={!!errors.house}
                      helperText={errors.house?.message}
                    >
                      {Object.keys(BETTING_HOUSES).sort().map((house) => (
                        <MenuItem key={house} value={house}>
                          {house}
                        </MenuItem>
                      ))}
                    </TextField>
                  </FormControl>
                )}
              />
            </Stack>
          </Box>

          {/* Desktop layout */}
          <Stack spacing={3} sx={{ mb: 3, display: { xs: 'none', md: 'block' } }}>
            <Grid container spacing={3}>
              <Grid item xs={12} sm={4}>
                <Controller
                  name="date"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Data"
                      type="date"
                      error={!!errors.date}
                      helperText={errors.date?.message}
                      InputLabelProps={{ shrink: true }}
                    />
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={4}>
                <Controller
                  name="amount"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Valor Apostado (R$)"
                      type="number"
                      error={!!errors.amount}
                      helperText={errors.amount?.message}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={4}>
                <Controller
                  name="return"
                  control={control}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Retorno (R$)"
                      type="number"
                      error={!!errors.return}
                      helperText={errors.return?.message}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Grid container spacing={3}>
              <Grid item xs={12} sm={6}>
                <Controller
                  name="house"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.house}>
                      <Typography variant="subtitle2" gutterBottom>
                        🏠 Casa de Aposta
                      </Typography>
                      
                      {/* Quick selection buttons for popular houses */}
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                          Casas populares:
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {['BRX Bet', 'Betano', 'PixBet', 'Bet365', 'KTO'].map((house) => (
                            <Button
                              key={house}
                              variant={field.value === house ? "contained" : "outlined"}
                              size="small"
                              onClick={() => field.onChange(house)}
                              sx={{ 
                                minWidth: 'auto',
                                px: 2,
                                py: 0.5,
                                fontSize: '0.75rem',
                                textTransform: 'none'
                              }}
                            >
                              {house}
                            </Button>
                          ))}
                        </Stack>
                      </Box>

                      {/* Full dropdown for all houses */}
                      <TextField
                        {...field}
                        select
                        fullWidth
                        label="Ou escolha da lista completa"
                        error={!!errors.house}
                        helperText={errors.house?.message}
                      >
                        {Object.keys(BETTING_HOUSES).sort().map((house) => (
                          <MenuItem key={house} value={house}>
                            {house}
                          </MenuItem>
                        ))}
                      </TextField>
                    </FormControl>
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={3}>
                <Controller
                  name="betType"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.betType}>
                      <InputLabel>Tipo</InputLabel>
                      <Select {...field} label="Tipo">
                        {Object.entries(BET_TYPES).map(([key, type]) => (
                          <MenuItem key={key} value={key}>
                            {type.icon} {type.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.betType && (
                        <FormHelperText>{errors.betType.message}</FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
              
              <Grid item xs={12} sm={3}>
                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <FormControl fullWidth error={!!errors.status}>
                      <InputLabel>Status</InputLabel>
                      <Select {...field} label="Status">
                        {Object.entries(STATUS_OPTIONS).map(([key, value]) => (
                          <MenuItem key={key} value={key}>
                            {value.label}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.status && (
                        <FormHelperText>{errors.status.message}</FormHelperText>
                      )}
                    </FormControl>
                  )}
                />
              </Grid>
            </Grid>
          </Stack>

          {/* Profit Preview for Desktop */}
          {profitCalculated !== null && (
            <Box sx={{ mb: 3, textAlign: 'center' }}>
              <Alert 
                severity={profitCalculated >= 0 ? 'success' : 'error'}
                sx={{ fontSize: '1.2rem', fontWeight: 'bold' }}
              >
                {profitCalculated >= 0 ? '💰 LUCRO: ' : '📉 PREJUÍZO: '}
                {formatCurrency(Math.abs(profitCalculated))}
              </Alert>
            </Box>
          )}

          {/* Description */}
          <Controller
            name="description"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Descrição da Aposta (opcional)"
                placeholder="Ex: Flamengo x Palmeiras - Over 2.5 gols"
                size={isMobile ? 'small' : 'medium'}
                multiline={!isMobile}
                rows={isMobile ? 1 : 2}
                sx={{ mb: 3 }}
              />
            )}
          />
          
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Button
              type="submit"
              variant="contained"
              startIcon={<AddIcon />}
              disabled={isSubmitting}
              size={isMobile ? 'medium' : 'large'}
              sx={{ 
                minWidth: isMobile ? 250 : 300, 
                minHeight: isMobile ? 48 : 60,
                fontSize: isMobile ? '1rem' : '1.2rem',
                fontWeight: 'bold',
                px: isMobile ? 3 : 4,
                py: isMobile ? 1.5 : 2
              }}
            >
              {isSubmitting ? 'Salvando...' : 'Adicionar Aposta'}
            </Button>
          </Box>
        </form>
      </CardContent>
    </Card>
  )
}