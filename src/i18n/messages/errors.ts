import { defineMessages } from "../define";

/** Keys double as Zod messages; see `errorText` in `src/i18n/action.ts`. */
export const errors = defineMessages({
  en: {
    checkForm: "Something in that form needs another look.",
    eventNameRequired: "Give your event a name.",
    dateInvalid: "Use a valid date.",
    nameRequired: "A name is required.",
    roleRequired: "Pick a role.",
    customRoleRequired: "Name the custom role.",
    emailInvalid: "Please enter a valid email address.",
    emailSendFailed: "We couldn't send that email. Please try again.",
    emailNotConfigured: "Email isn't set up on this site yet, so nothing was sent.",
    taskRequired: "Give the task a name.",
    csvEmpty: "Paste a guest list first.",
    csvNoGuests: "No guests found. Check the format and try again.",
    noOneToInvite: "No one left to invite. Add an email address first.",
    rsvpInvalidLink: "This invitation link isn't valid.",
    rsvpChoose: "Please choose whether you can make it.",
    rsvpGeneric: "Something in that reply didn't look right. Please try again.",
    tooMany: "That's a lot of tries in a short time. Please wait a few minutes.",
  },
  es: {
    checkForm: "Revisa el formulario, hay algo que corregir.",
    eventNameRequired: "Ponle un nombre a tu evento.",
    dateInvalid: "Usa una fecha válida.",
    nameRequired: "Falta el nombre.",
    roleRequired: "Elige un papel.",
    customRoleRequired: "Escribe el nombre del papel.",
    emailInvalid: "Escribe un correo electrónico válido.",
    emailSendFailed: "No pudimos enviar el correo. Inténtalo de nuevo.",
    emailNotConfigured:
      "El correo todavía no está configurado en este sitio, así que no se envió nada.",
    taskRequired: "Ponle un nombre a la tarea.",
    csvEmpty: "Primero pega una lista de invitados.",
    csvNoGuests: "No encontramos invitados. Revisa el formato e inténtalo de nuevo.",
    noOneToInvite: "Ya no queda nadie por invitar. Agrega primero un correo.",
    rsvpInvalidLink: "Este enlace de invitación no es válido.",
    rsvpChoose: "Dinos si vas a poder venir.",
    rsvpGeneric: "Algo en tu respuesta no se ve bien. Inténtalo de nuevo.",
    tooMany: "Son muchos intentos en poco tiempo. Espera unos minutos.",
  },
});
