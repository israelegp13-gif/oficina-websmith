import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { UserProfile } from "@/lib/user-profile";

export function UserAvatar({ profile }: { profile: UserProfile }) {
  return (
    <div className="flex items-center gap-2.5" title={profile.email ?? profile.name}>
      <Avatar className="h-9 w-9 ring-1 ring-border">
        {profile.avatarUrl && (
          <AvatarImage
            src={profile.avatarUrl}
            alt={`Foto de perfil de ${profile.name}`}
            // Fotos do Google retornam 403 quando enviadas com Referer de outro domínio.
            referrerPolicy="no-referrer"
          />
        )}
        <AvatarFallback aria-hidden="true" className="text-xs font-semibold text-foreground">
          {profile.initials}
        </AvatarFallback>
      </Avatar>
      <span className="sr-only max-w-[10rem] truncate text-sm font-medium text-foreground sm:not-sr-only">
        {profile.name}
      </span>
    </div>
  );
}
