import { Box } from '@mui/material'

/** "Where does salinity get saltier and fresher?", with the two words in their map colors. */
export default function SaltierFresherTitle() {
  return (
    <>
      Where does salinity get{' '}
      <Box component="span" sx={{ color: 'salinity.pink' }}>
        saltier
      </Box>{' '}
      and{' '}
      <Box component="span" sx={{ color: 'salinity.teal' }}>
        fresher
      </Box>
      ?
    </>
  )
}
