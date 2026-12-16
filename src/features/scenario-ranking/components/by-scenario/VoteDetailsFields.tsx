import { OutlinedInput, Stack, Typography } from '@mui/material'
import { jtSpacing, ranking } from '@/theme'
import { COMMENT_MAX } from '../../model/votes'
import type { VoteDetails } from '../../model/votes'
import { ZIPCODE_FIELD_ID } from './voteDisplay'

const { details: size } = ranking.vote

const COMMENT_FIELD_ID = 'vote-comment'

const inputSx = {
  typography: 'controlValue',
  color: 'common.white',
  bgcolor: 'base.900',
  '& .MuiOutlinedInput-notchedOutline': { borderColor: 'border.strong' },
  '&:hover:not(.Mui-error) .MuiOutlinedInput-notchedOutline': { borderColor: 'base.200' },
} as const

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: string }) {
  return (
    <Typography variant="body2" component="label" htmlFor={htmlFor} sx={{ color: 'common.white' }}>
      {children}{' '}
      <Typography variant="captionSmall" component="span">
        (optional)
      </Typography>
    </Typography>
  )
}

/** Where a visitor lives and why they poured as they did: both optional, both public. */
export default function VoteDetailsFields({
  details,
  zipcodeError,
  onChange,
  onZipcodeBlur,
}: {
  details: VoteDetails
  zipcodeError: boolean
  onChange: (details: VoteDetails) => void
  onZipcodeBlur: () => void
}) {
  const { zipcode = '', comment = '' } = details
  return (
    <Stack spacing={jtSpacing.gap.sm}>
      <Stack spacing={0.75}>
        <FieldLabel htmlFor={ZIPCODE_FIELD_ID}>Your zipcode</FieldLabel>
        <OutlinedInput
          id={ZIPCODE_FIELD_ID}
          size="small"
          value={zipcode}
          error={zipcodeError}
          onChange={(event) =>
            onChange({ ...details, zipcode: event.target.value.replace(/\D/g, '').slice(0, 5) })
          }
          onBlur={onZipcodeBlur}
          inputProps={{
            inputMode: 'numeric',
            autoComplete: 'postal-code',
            'aria-describedby': zipcodeError ? `${ZIPCODE_FIELD_ID}-error` : undefined,
          }}
          sx={{ ...inputSx, width: size.zipcodeWidth }}
        />
        {zipcodeError && (
          <Typography
            id={`${ZIPCODE_FIELD_ID}-error`}
            role="alert"
            variant="captionSmall"
            component="p"
            sx={{ color: 'accent.brickText' }}
          >
            Enter 5 digits, or leave it blank.
          </Typography>
        )}
      </Stack>
      <Stack spacing={0.75}>
        <FieldLabel htmlFor={COMMENT_FIELD_ID}>Why these futures?</FieldLabel>
        <OutlinedInput
          id={COMMENT_FIELD_ID}
          size="small"
          multiline
          minRows={size.commentRows}
          maxRows={size.commentRows * 2}
          value={comment}
          onChange={(event) => onChange({ ...details, comment: event.target.value })}
          inputProps={{ maxLength: COMMENT_MAX, 'aria-describedby': `${COMMENT_FIELD_ID}-left` }}
          sx={inputSx}
        />
        {comment && (
          <Typography
            id={`${COMMENT_FIELD_ID}-left`}
            variant="captionSmall"
            component="p"
            sx={{ textAlign: 'right' }}
          >
            {COMMENT_MAX - comment.length} characters left
          </Typography>
        )}
      </Stack>
      <Typography variant="captionProse" component="p" sx={{ color: 'base.100' }}>
        Both are public, shown with where your water went. Please leave out names and addresses.
      </Typography>
    </Stack>
  )
}
