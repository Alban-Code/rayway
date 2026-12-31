import { useCardDetail } from "@/lib/hooks/useCardDetail";
import { useState } from "react";

// La carte du Leader, dans la langue du catalogue.
export function useLeaderCard(code: string, lang: string) {
    const { data, isPending, error } = useCardDetail(code, lang)
    // Un changement de langue qui échoue ne renvoie aucune donnée : l'éditeur garde le dernier Leader reçu.
    const [lastLeader, setLastLeader] = useState(data)
    if (data && data !== lastLeader) setLastLeader(data)
    const leader = data ?? (lastLeader?.code === code ? lastLeader : undefined)

    return { leader, isPending, error }
}
