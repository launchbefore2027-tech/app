import { REGEXP_ONLY_DIGITS } from "input-otp"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

const slotClass = "h-12 w-11 bg-card text-lg font-semibold sm:h-14 sm:w-12"

export function InputOTPDemo(props: any) {
  const { handleOTPChange, otp, setOtp } = props;

  return (
    <InputOTP
      maxLength={6}
      onChange={setOtp}
      value={otp}
      pattern={REGEXP_ONLY_DIGITS}
      inputMode="numeric"
      autoComplete="one-time-code"
      autoFocus
      aria-label="One-time code"
    >
      <InputOTPGroup>
        <InputOTPSlot index={0} className={slotClass} onChange={(val) => handleOTPChange(val, 0)} />
        <InputOTPSlot index={1} className={slotClass} onChange={(val) => handleOTPChange(val, 1)} />
        <InputOTPSlot index={2} className={slotClass} onChange={(val) => handleOTPChange(val, 2)} />
      </InputOTPGroup>
      <InputOTPSeparator className="text-muted-foreground" />
      <InputOTPGroup>
        <InputOTPSlot index={3} className={slotClass} onChange={(val) => handleOTPChange(val, 3)} />
        <InputOTPSlot index={4} className={slotClass} onChange={(val) => handleOTPChange(val, 4)} />
        <InputOTPSlot index={5} className={slotClass} onChange={(val) => handleOTPChange(val, 5)} />
      </InputOTPGroup>
    </InputOTP>
  )
}
