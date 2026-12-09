# Portfolio: Autopiloten der kører i ring (Floyd)

**Visualisering:** [visualiseringer/floyd/index.html](../../../../../../visualiseringer/floyd/index.html)
viser det samme som koden i `FloydLinkedList.java`, trin for trin: samme ruter, samme løkker og samme resultat.
Java printer kun resultatet; tabellerne nedenfor er dem, visualiseringen viser undervejs.
Skærmbilleder af opgave 1 trin for trin: [skaermbilleder](../../../../../../visualiseringer/floyd/skaermbilleder/).

## Opgave 1: Kører autopiloten i ring?

| Iteration | Turtle (langsom) | Hare (hurtig) |
|---|---|---|
| Start | A | A |
| 1 | B | C |
| 2 | C | E |
| 3 | D | D |

De mødes i **D**, så autopiloten kører i ring.

## Opgave 2: Hvor starter ringen, og hvor lang er den?

Turtle flyttes tilbage til A, haren bliver i D, og begge flytter ét rum ad gangen:

| Trin | Turtle (fra A) | Hare (fra mødestedet) |
|---|---|---|
| Start | A | D |
| 1 | B | E |
| 2 | C | C |

- **Ringens første rum:** C
- **Ringens længde:** 3 (D → E → C → D)
- **Halens længde:** 2 (A → B → C). Det er det samme som antal trin i tabellen ovenfor.

## Opgave 3: Når der er en udgang

**E → F:** haren når null efter 3 iterationer, så der er ingen ring.

| Iteration | Turtle (langsom) | Hare (hurtig) |
|---|---|---|
| Start | A | A |
| 1 | B | C |
| 2 | C | E |
| 3 | D | null |

Kanttilfælde:

- **Rute uden rum (`head == null`):** `hare` er null fra start, så while-løkken kører ikke, og
  metoden returnerer null. Der kommer ingen `NullPointerException`, fordi `hare != null` tjekkes før `hare.next`.
- **Ét rum, der peger på sig selv:** efter første iteration står begge i A igen. Ringens start er A,
  længden er 1, og halen er 0.
- **To rum med samme navn (A → B → C → D → C → null):** i iteration 2 står begge markører i et rum, der
  hedder C, men det er to forskellige noder. `turtle == hare` sammenligner identitet, så de mødes ikke,
  og programmet siger korrekt: ingen ring. `Node` overskriver ikke `equals`/`hashCode`, så logbogen
  (HashSet) ser heller ikke de to C'er som samme rum. Havde vi sammenlignet på navn, ville vi fejlagtigt finde en ring.
- **Ingen ring, lige antal rum (A–D):** to skridt lander præcis på null, så `hare == null` stopper løkken.
- **Ingen ring, ulige antal rum (A–E):** haren står i det sidste rum, E, hvor `E.next == null`, så den
  kan ikke tage to skridt. Derfor skal løkken tjekke både `hare != null` og `hare.next != null`.

## Opgave 4: Logbog eller to markører?

Station med 1.000.000 rum, ringen starter i rum nr. 400.000. Begge versioner finder samme
rum (R400000). Målt på min maskine (5 kørsler):

| | Tid pr. kørsel | Ekstra hukommelse |
|---|---|---|
| Floyd (fase 1 + 2) | ca. 11–31 ms | 2 referencer |
| Logbog (HashSet) | ca. 157–292 ms | ca. 43 MB (1.000.000 rum i sættet) |

- **Tid:** begge er O(n). Logbogen besøger hvert rum én gang. Floyd går lidt flere skridt (haren går
  dobbelt, og fase 2 går halen igen), men stadig et konstant antal gange n.
- **Hukommelse:** logbogen er O(n): ét element i HashSet'et pr. rum. Floyd er O(1): kun `turtle` og
  `hare`, uanset hvor stor stationen er.
- **Hvorfor er Floyd også hurtigere i praksis?** Logbogen skal beregne `hashCode`, slå op i sættet og
  oprette et nyt entry-objekt for hvert rum (og sættet skal vokse undervejs). Floyd følger bare `next`.

## Opgave 5: Hvornår virker Floyd ikke?

Floyd bygger på, at **hvert rum har præcis én udgang** (`next`). Så er ruten fra A helt bestemt: enten
ender den i null, eller også ender den i én ring. Det er derfor, de to markører på samme rute
med forskellig fart *må* mødes i ringen.

Når B har to døre (til C og til F), er stationen ikke længere en linked list, men en **graf**. Der er
ikke én rute at følge: hvilken dør skal markørerne tage? Turtle og haren kan gå ad hver sin vej og
aldrig mødes, selvom der findes en ring, og et "mødested" ville ikke sige noget om ringens start.

Til en graf skal man i stedet bruge fx DFS, der husker hvilke rum der er på den aktuelle sti (ligesom
`path` i labyrint-opgaven): møder man et rum, der allerede er på stien, er der en ring.
