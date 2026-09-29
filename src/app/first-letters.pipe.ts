import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'firstLetters'
})
export class FirstLettersPipe implements PipeTransform {
    transform(value: string): string {
        if (!value) return ''; // Si la valeur est nulle ou vide, retourner une chaîne vide.
    
        const words = value.trim().split(' '); // Supprimer les espaces superflus et diviser en mots.
        if (words.length === 1) {
          // Si une seule lettre, renvoyer juste la première lettre.
          return words[0].charAt(0).toUpperCase();
        }
    
        const firstLetter = words[0].charAt(0).toUpperCase(); // Première lettre du premier mot.
        const lastLetter = words[words.length - 1].charAt(0).toUpperCase(); // Première lettre du dernier mot.
    
        return `${firstLetter}${lastLetter}`; // Retourner la combinaison.
      }
}
