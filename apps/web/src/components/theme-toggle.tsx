import { Moon, Sun } from 'lucide-react'
import { useAppearance } from '@/hooks/use-appearance'
import { Button } from '@/components/ui/button'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip'

/**
 * One-click light/dark toggle for the top-right header corner.
 * Explicitly choosing a mode pins it; the stored `system` default still
 * applies on first load.
 */
export function ThemeToggle() {
  const { resolvedAppearance, updateAppearance } = useAppearance()
  const isDark = resolvedAppearance === 'dark'

  const toggle = () => {
    updateAppearance(isDark ? 'light' : 'dark')
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={toggle}
          />
        }
      >
        {isDark ? (
          <Sun className="size-5" />
        ) : (
          <Moon className="size-5" />
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom">
        {isDark ? 'Light mode' : 'Dark mode'}
      </TooltipContent>
    </Tooltip>
  )
}
