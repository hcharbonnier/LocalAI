import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChipInput, ChipSelect } from './Workspace'
import {
  IMAGE_DIMENSION_MAX, IMAGE_DIMENSION_MIN, IMAGE_DIMENSION_STEP, IMAGE_SIZE_PRESETS,
  isValidImageDimension, parseSize,
} from '../../utils/studioWork'

// The Images workspace's size control: the square presets as one click, plus a
// custom width and height. The API takes any `WIDTHxHEIGHT` string.
export default function ImageSizeField({ value, onChange, onValidityChange, label, changed, disabled, testId = 'ws-size' }) {
  const { t } = useTranslation('media')
  const dims = parseSize(value)
  const [mode, setMode] = useState(IMAGE_SIZE_PRESETS.includes(value) ? value : 'custom')
  const [width, setWidth] = useState(dims ? String(dims.width) : '')
  const [height, setHeight] = useState(dims ? String(dims.height) : '')
  // The last size this control emitted, so an external value that echoes it back
  // does not overwrite what is being typed.
  const lastEmitted = useRef(value)

  useEffect(() => {
    if (value === lastEmitted.current) return
    lastEmitted.current = value
    const next = parseSize(value)
    setMode(IMAGE_SIZE_PRESETS.includes(value) ? value : 'custom')
    if (next) { setWidth(String(next.width)); setHeight(String(next.height)) }
  }, [value])

  const emit = (next) => {
    lastEmitted.current = next
    onChange(next)
  }

  const onMode = (next) => {
    if (next === 'custom') {
      setMode('custom')
      onValidityChange(isValidImageDimension(width) && isValidImageDimension(height))
      return
    }
    const preset = parseSize(next)
    setMode(next)
    setWidth(String(preset.width))
    setHeight(String(preset.height))
    onValidityChange(true)
    emit(next)
  }

  const onDimension = (which, raw) => {
    const next = { width: which === 'width' ? raw : width, height: which === 'height' ? raw : height }
    if (which === 'width') setWidth(raw)
    else setHeight(raw)
    const valid = isValidImageDimension(next.width) && isValidImageDimension(next.height)
    onValidityChange(valid)
    if (valid) emit(`${Number(next.width)}x${Number(next.height)}`)
  }

  const valid = isValidImageDimension(width) && isValidImageDimension(height)
  const options = [
    ...IMAGE_SIZE_PRESETS.map(s => ({ value: s, label: s.replace('x', ' × ') })),
    { value: 'custom', label: t('image.labels.sizeCustom') },
  ]

  return (
    <>
      <ChipSelect label={label} value={mode} onChange={onMode} options={options} changed={changed} disabled={disabled} testId={testId} />
      {mode === 'custom' && (
        <>
          <ChipInput
            label={t('image.labels.width')}
            ariaLabel={t('image.labels.width')}
            value={width}
            onChange={(v) => onDimension('width', v)}
            type="number"
            min={IMAGE_DIMENSION_MIN}
            max={IMAGE_DIMENSION_MAX}
            step={IMAGE_DIMENSION_STEP}
            inputMode="numeric"
            invalid={!valid}
            changed={changed}
            disabled={disabled}
            testId={`${testId}-width`}
          />
          <ChipInput
            label={t('image.labels.height')}
            ariaLabel={t('image.labels.height')}
            value={height}
            onChange={(v) => onDimension('height', v)}
            type="number"
            min={IMAGE_DIMENSION_MIN}
            max={IMAGE_DIMENSION_MAX}
            step={IMAGE_DIMENSION_STEP}
            inputMode="numeric"
            invalid={!valid}
            changed={changed}
            disabled={disabled}
            testId={`${testId}-height`}
          />
          {!valid && (
            <span className="studio-ws-hint studio-ws-hint--error" role="status" data-testid={`${testId}-hint`}>
              {t('image.labels.sizeInvalid')}
            </span>
          )}
        </>
      )}
    </>
  )
}
