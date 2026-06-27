import { QrImage } from './QrImage'

const LINKEDIN_QR_SRC = '/assets/qr/linkedin.png'

interface LinkedInQrProps {
  size?: number
  className?: string
  label?: string
}

/** Shared LinkedIn QR — paste image at public/assets/qr/linkedin.png */
export function LinkedInQr({ size, className, label = 'LinkedIn' }: LinkedInQrProps) {
  return <QrImage src={LINKEDIN_QR_SRC} label={label} size={size} className={className} />
}

export { LINKEDIN_QR_SRC }
