import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

/**
 * Type définissant les options de fréquence d'entraînement pour une demande de devis.
 */
type QuoteFrequency = '1x/semaine' | '2x/semaine' | '3x ou plus';

/**
 * Composant Modal pour la demande de devis (Quote Request).
 * * @description
 * Ce composant affiche une fenêtre modale permettant à un utilisateur (prospect/client)
 * de formuler une demande de devis personnalisé auprès d'un coach spécifique.
 * Il recueille l'objectif principal de l'utilisateur ainsi que la fréquence d'entraînement souhaitée.
 */
@Component({
  selector: 'app-quote-request-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './quote-request-modal.component.html'
})
export class QuoteRequestModalComponent {
  /** * Nom du coach à qui la demande de devis est adressée. 
   * Transmis par le composant parent. Par défaut : 'Coach Mock'.
   */
  @Input() coachName: string = 'Coach Mock';

  /** * Événement émis lors de la fermeture de la modale.
   * Émet `true` si le devis a été soumis avec succès, ou `false` si l'action a été annulée.
   */
  @Output() close = new EventEmitter<boolean>();

  /** Modèle de donnée : Objectif sportif saisi par l'utilisateur dans le champ de texte. */
  objective: string = '';
  
  /** Modèle de donnée : Fréquence d'entraînement actuellement sélectionnée (par défaut : 2x/semaine). */
  frequency: QuoteFrequency = '2x/semaine';
  
  /** Liste en lecture seule des options de fréquences disponibles pour le menu déroulant. */
  readonly frequencyOptions: QuoteFrequency[] = ['1x/semaine', '2x/semaine', '3x ou plus'];

  /**
   * Gère l'annulation et la fermeture de la modale.
   * * @description
   * Émet l'événement `close` avec la valeur `false` pour indiquer au parent 
   * qu'aucune soumission n'a eu lieu.
   */
  onClose(): void {
    this.close.emit(false);
  }

  /**
   * Valide et soumet la demande de devis.
   * * @description
   * Construit le payload contenant les informations saisies (nom du coach, objectif, 
   * fréquence, date de soumission) et le trace dans la console (simulation d'appel API).
   * Émet ensuite l'événement `close` avec la valeur `true` pour fermer la modale sur un succès.
   */
  submitQuote(): void {
    console.log('Quote request payload:', {
      coachName: this.coachName,
      objective: this.objective,
      frequency: this.frequency,
      submittedAt: new Date().toISOString()
    });

    this.close.emit(true);
  }
}