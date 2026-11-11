# Les lignes RZ1 des logs SIM

Guide de lecture, vérifié le 2026-11-02 sur 91 logs (89 contiennent du RZ1). Les exemples viennent du log `data/sim_logs/2026-11-02T12.55.12.log` (numéros de ligne du fichier, balises `<link>` retirées).

## À quoi ça sert

Un log SIM mélange deux sortes de lignes:

- **Lignes lisibles** (`[Joueur] Deploy Fullalead…`, `End Turn`, `hit for 1 damage`): elles racontent *ce qui se passe* et *pourquoi*, mais restent vagues sur *d'où vient* et *où va* chaque carte.
- **Lignes `RZ1|…`**: une ligne par **déplacement de carte** entre deux zones, avec la position exacte dans chaque zone. Elles disent *ce qui bouge*, jamais pourquoi.

Rejouer uniquement les lignes RZ1 reconstitue la Hand, le Board, la Life et le Trash **exactement** comme les Snapshots de fin de tour (2030 Snapshots comparés sur les 89 logs, 0 écart, ordre des cartes compris). Mesure: `python scripts/measure_rz1.py` depuis `apps/ai`.

## Les quatre sortes de lignes RZ1

| Ligne | Rôle |
|---|---|
| `RZ1\|HDR\|1.44a\|2\|RZ1` | En-tête, version du SIM (présent dans 61 logs sur 89) |
| `RZ1\|PLY\|1\|Onelioh#2452\|OP16-080` | Déclare le joueur **1** = ce nom, avec son Leader |
| `RZ1\|176\|1\|OP09-099\|1\|5\|7\|0\|1\|1\|0\|0\|0` | Un **mouvement** de carte (13 champs) |
| `RZ1\|CHK\|176\|1\|40\|5\|0\|4\|8\|2\|0\|1\|1\|0` | Un **contrôle**: la taille de chaque zone après le mouvement (14 champs) |

## Lire un mouvement

```
RZ1 | 176 | 1 | OP09-099 | 1 | 5 | 7 | 0 | 1 | 1 | 0 | 0 | 0
      seq  jou. code       de  idx vers idx   flags (sens inconnu)
```

- **seq**: numéro d'ordre du mouvement dans la partie.
- **jou.**: 1 ou 2, à relier au nom via les lignes `PLY`.
- **code**: la carte (ou `Don` pour une carte DON!!).
- **de / idx**: zone d'origine et position dans cette zone (0 = première).
- **vers / idx**: zone d'arrivée et position dans cette zone.
- **flags** (5 derniers champs): sens inconnu, probablement face visible / couché. Ne pas s'en servir.

### Les numéros de zone

| Id | Zone | Preuve |
|---|---|---|
| 0 | Deck | déduit (les pioches partent de là) |
| **1** | **Hand** | 100% de concordance avec les Snapshots |
| **2** | **Board** (Characters) | 100% |
| **3** | **Life** | 100% |
| 4 | Pioche de DON!! | déduit (voir `CHK`) |
| 5 | DON!! en jeu (zone de coût) | déduit |
| **6** | **Trash** | 100% |
| 7 | **Stage** | déduit: le seul endroit où va `OP09-099` au Deploy, et aucun Snapshot ne le liste |
| 8 | Leader | déduit: toujours 1 carte |
| 9 | DON!! attachés à une carte | déduit (voir exemple DON!!) |

Seuls 1, 2, 3 et 6 sont **prouvés**. Les autres sont des déductions cohérentes mais non confrontées à un Snapshot.

## Lire un `CHK`

```
RZ1 | CHK | 176 | 1 |  40 | 5 | 0 | 4 |  8 |  2 | 0 | 1 | 1 | 0
            seq  jou. zone0 z1  z2  z3  z4   z5   z6  z7  z8  z9
```

C'est le nombre de cartes dans chaque zone du joueur, **après** le mouvement de même `seq`. Il vérifie notre lecture: en appliquant chaque mouvement aux compteurs précédents, on retombe sur le `CHK` suivant (33 304 mouvements sur 33 304).

## Exemples réels

### 1. Piocher une carte (ligne 384, log du 2 novembre)

```
[Onelioh#2452] Drew card from deck: Fullalead [OP09-099]        ← texte
RZ1|172|1|OP09-099|0|40|1|5|1|1|0|0|0                           ← mouvement
RZ1|CHK|172|1|40|6|0|4|10|0|0|0|1|0                             ← contrôle
```

Joueur 1: `OP09-099` quitte le **deck** (0, position 40, le haut) et arrive dans la **Hand** (1) à la position 5, donc à la fin de la main (elle avait 5 cartes). Le `CHK` montre la Hand à 6 et le deck à 40.

### 2. Jouer un Stage: ce que le texte ne dit pas (lignes 396-401)

```
RZ1|176|1|OP09-099|1|5|7|0|1|1|0|0|0     Hand idx 5 → zone 7 (Stage) idx 0
[Onelioh#2452] Deploy Fullalead [OP09-099]
RZ1|177|1|OP09-099|1|3|6|0|1|1|0|0|0     Hand idx 3 → zone 6 (Trash) idx 0
[Onelioh#2452] Fullalead: Rest Fullalead
[Onelioh#2452] Fullalead: Trash Fullalead
```

Le texte écrit **la même chose** pour le Stage et pour la carte défaussée: `Fullalead [OP09-099]`. Le mot « stage » n'apparaît dans aucun des 91 logs. RZ1 lève le doute:

- le premier exemplaire va en zone **7** (Stage, il reste en jeu);
- le second, un autre exemplaire du même code, va en zone **6** (Trash), pris dans la Hand (zone 1, idx 3), pas depuis le Stage.

C'est la raison principale d'utiliser RZ1: le même code de carte peut être dans deux zones.

### 3. Jouer un Character

```
RZ1|182|1|OP16-110|1|1|2|0|1|1|0|0|0     Hand idx 1 → zone 2 (Board) idx 0
[Onelioh#2452] Deploy Vasco Shot [OP16-110]
```

Le Board du Snapshot suivant est `[OP16-110]`, sans Fullalead (le Stage n'est pas au Board).

### 4. Perdre une Life sur une attaque (ligne 466)

```
[JesseDConde#5143] Monkey D. Luffy attacking Marshall D. Teach
RZ1|197|1|OP09-093|3|3|1|4|1|1|0|0|0     Life idx 3 → Hand idx 4
RZ1|CHK|197|1|39|5|1|3|8|2|1|1|1|0       Life: 4 → 3, Hand: 4 → 5
Marshall D. Teach hit for 1 damage
```

La carte du dessus de la Life passe dans la main du défenseur. Pas besoin de règle: on retire la carte de la zone 3 et on l'ajoute à la zone 1. La Life vaut 3, comme le Snapshot de fin de tour.

### 5. Une carte détruite (ligne 627)

```
RZ1|244|2|OP09-076|2|1|6|0|1|1|0|0|0     Board idx 1 → Trash idx 0
[JesseDConde#5143] Roronoa Zoro Destroyed
```

Le Character quitte le Board (zone 2) pour le Trash (zone 6). La position (idx 1) dit **lequel** des deux Characters du Board est parti, même s'ils ont le même code.

### 6. DON!! attaché à un Leader (lignes 457-459)

```
[JesseDConde#5143] Attach 2 Don to Monkey D. Luffy (2 Total)
RZ1|195|2|Don|5|2|9|9900|1|1|0|0|0      DON!! zone de coût → zone 9
RZ1|196|2|Don|5|2|9|9901|1|1|0|0|0
```

Le `CHK` montre la zone 9 passer de 0 à 1 puis 2. L'`idx` d'arrivée (`9900`, `9901`) n'est pas une vraie position: il encode probablement la cible de l'attache. **Pas compris**.

## Pièges

- **Ordre ligne RZ1 / ligne texte non stable.** À la pioche, le texte vient avant le RZ1; pour un Deploy, le RZ1 vient avant; pour un dégât, il vient entre deux lignes texte. Ne jamais apparier une ligne texte et une ligne RZ1 « par proximité ».
- **Les noms de joueur contiennent un caractère invisible** (zéro-largeur) avant le `#`. Comparer les noms tels quels, ne pas les nettoyer d'un seul côté.
- **Deux logs sans aucun RZ1:** `2026-10-19T11.19.59.log` et `2026-10-10T07.35.00.log`. Le code qui lit RZ1 doit rester muet sur ces parties.
- **28 logs sans ligne `HDR` ni `PLY`** (anciennes versions). Le format des mouvements est le même, mais rien ne dit quel numéro (1 ou 2) est quel joueur. Règle de repli: **le joueur 1 est celui de la 2e ligne `Leader is`**. Elle est vraie dans les 60 logs qui ont des `PLY`, et elle redonne les Snapshots des 28 autres sans aucun écart (642 Snapshots).
- **Les mouvements de deck et de DON!!** n'indiquent pas le contenu de ces zones, seulement leur taille.

## Ce qu'on ne sait pas encore

- Le sens des 5 flags.
- L'encodage de l'`idx` en zone 9 (DON!! attachés).
- Les zones 0, 4, 5, 7, 8, 9 ne sont pas confrontées à un Snapshot lisible.
- Comment RZ1 se comporte si le SIM change de version.

## Pour vérifier soi-même

```
cd apps/ai
python scripts/measure_rz1.py
```

Chaque ligne `X: compared N / same cards N / same order N` doit afficher le même nombre (2030 aujourd'hui). Toute ligne `idx mismatch` ou `card not in zone` signale une mauvaise lecture d'un champ.
