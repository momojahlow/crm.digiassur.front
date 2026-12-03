# Moteurs de calcul indicatif Auto et Moto

Les calculs de cette démonstration sont implémentés dans `client/src/lib/morocco-insurance-quotes.ts` et `client/src/lib/morocco-auto-venal.ts`. Ils suivent les montants, taux et formules communiqués pour Digiassur. Le dépôt ne confirme pas indépendamment que ces barèmes constituent les tarifs actuellement applicables d’un assureur ou d’un organisme réglementaire. Les résultats sont indicatifs et ne sont pas des devis contractuels.

## Auto — Start, Go et Fast

Entrées : énergie, puissance fiscale entière positive, valeur à neuf positive, CRM entre 0,50 et 1,40 (défaut 1,00) et durée annuelle, semestrielle ou trimestrielle.

Le barème RC de base est de 1 840 / 2 238 / 2 429 / 3 490 DH selon les tranches de CV fournies, avec tranches Diesel distinctes des autres énergies. La RC nette est calculée par `RC_base × CRM × ratio_durée`. Les ratios sont 1,00, 0,54 et 0,27.

Les garanties annuelles suivent les entrées fournies :

- **Start** : GA = 0 DH.
- **Go** : PTA 125 DH + Incendie/Vol/Bris de glace 400 DH + Dommages Collision 350 DH jusqu’à 200 000 DH inclus, puis 500 DH.
- **Fast** : PTA 200 DH + Incendie/Vol/Bris de glace 400 DH + Tierce Complète par paliers de valeur à neuf, puis 0,70 % au-delà de 500 000 DH.

La durée prorate RC et GA, mais pas le CNPAC fixe de 17 DH. Les taxes Auto sont calculées selon les taux transmis : taxe RC 16,5 %, taxe GA 15 % et EVCAT (4,5 % de RC + 2,5 % de GA). La prime TTC finale est arrondie à deux décimales.

## Moto — RC + Défense & Recours

Le barème RC annuel fourni pour les catégories 1 à 5 est respectivement 602, 1 217, 1 581, 2 216 et 1 883 DH. Défense & Recours est incluse à 0 DH. La RC nette est arrondie à deux décimales après application du ratio de durée; la taxe RC (16,5 %) et l’EVCAT (4,5 %) sont chacune arrondies à deux décimales; le CNPAC fixe de 17 DH n’est pas proratisé.

Les plages communiquées se chevauchent à 125 cm³ entre les catégories 3 (« 50 à 125 cm³ ») et 4 (« ≥ 125 cm³ »). L’interface signale cette ambiguïté et recommande de confirmer la catégorie portée sur les documents du véhicule.

## Valeur vénale

`calculateValeurVenale` compte les mois complets à partir de la date de première mise en circulation. La valeur baisse de manière composée à 1,5 % par mois pour les 12 premiers mois, puis à 1 % par mois jusqu’au 54e mois inclus. Au-delà de 54 mois, le plancher fourni de 54 % de la valeur neuve s’applique. La valeur retournée est arrondie à l’entier le plus proche. Une valeur neuve non positive, une date absente ou une date invalide retourne la valeur neuve.

## Vérifications automatisées

`morocco-insurance-quotes.test.ts` vérifie notamment les trois cas Auto transmis : Diesel, 6 CV, 140 000 DH, CRM 1,00, annuel donnent Start 2 956,09 DH, Go 3 984,22 DH et Fast 4 777,34 DH. Le cas Moto catégorie 3 annuel produit RC nette 1 581,00 DH, taxe RC 260,87 DH, EVCAT 71,15 DH et TTC 1 930,02 DH.

`morocco-auto-venal.test.ts` couvre les résultats fournis pour 200 000 DH à 0, 12, 24, 54 et 60 mois : 200 000, 166 826, 147 872, 109 381 et 108 000 DH.
