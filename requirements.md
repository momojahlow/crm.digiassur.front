# Exigences produit — formulaires de devis

- Dans tous les formulaires de devis, demander le numéro de téléphone du prospect et le garder obligatoire; ne pas le supprimer ni le rendre facultatif.
- L’adresse e-mail est facultative tant qu’aucun envoi réel n’est effectué; si elle est renseignée, la valider.
- Ne pas demander une ville dans le profil commun; demander une localisation seulement lorsqu’elle décrit le risque assuré, par exemple la ville du logement en Habitation.
- Conserver le consentement requis au début du parcours et la confirmation de démonstration à l’étape finale.

## CRM dans les devis Auto et Moto

- Sur `/devis/auto` et `/devis/moto`, demander un champ select requis nommé exactement `taux_crm`, correspondant au coefficient de bonus-malus.
- Proposer les valeurs `0.50`, `0.60`, `0.70`, `0.80`, `0.90`, `1.00`, `1.20` et `1.40`, avec leurs libellés de bonus/malus; sélectionner `1.00` par défaut.
- Conserver la valeur `taux_crm` dans l’état du parcours, la rétablir à `1.00` lors d’une réinitialisation et l’afficher dans le récapitulatif avant confirmation.
- Ces parcours restent des démonstrations locales : aucune demande réelle n’est envoyée et aucune donnée n’est enregistrée; le nom `taux_crm` doit rester exploitable lors du futur branchement API.
