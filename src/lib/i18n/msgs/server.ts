import { type Messages } from "../types";

/* Server action errors and the contact page. */
const server: Messages = {
  /* ---------- Action errors (app/actions.ts) */
  "כבר אישרתם את #{id} באותו מועד. אפשר להציע ללקוח מועד אחר.": ["You already confirmed #{id} at that time. You can propose another time to the customer.", "Вы уже подтвердили №{id} на это время. Можно предложить клиенту другое время."],
  "המועד הזה כבר תפוס. בחרו מועד אחר.": ["That time is already taken. Choose another.", "Это время уже занято. Выберите другое."],
  "צריך להתחבר כדי להמשיך.": ["Please sign in to continue.", "Чтобы продолжить, войдите в аккаунт."],
  "אין לכם הרשאה לפעולה הזו.": ["You don't have permission to do that.", "У вас нет прав на это действие."],
  "הסטטוס של ההזמנה השתנה בינתיים. רעננו את העמוד.": ["The booking status has changed in the meantime. Refresh the page.", "Статус заказа тем временем изменился. Обновите страницу."],
  "המפעיל לא זמין כרגע להזמנות.": ["This provider isn't taking bookings right now.", "Исполнитель сейчас не принимает заказы."],
  "החבילה הזו כבר לא זמינה. בחרו חבילה אחרת.": ["That package is no longer available. Choose another.", "Этот пакет больше недоступен. Выберите другой."],
  "התאריך כבר עבר. בחרו תאריך עתידי.": ["That date has passed. Choose a future date.", "Эта дата уже прошла. Выберите будущую."],
  "המפעיל לא עובד בתאריך הזה. בחרו תאריך אחר.": ["The provider doesn't work on that date. Choose another.", "Исполнитель не работает в этот день. Выберите другую дату."],
  "השעה הזו לא זמינה. בחרו שעה אחרת.": ["That time isn't available. Choose another.", "Это время недоступно. Выберите другое."],
  "מספר הילדים לא תקין.": ["The number of children isn't valid.", "Неверное количество детей."],
  "חסר דירוג באחת השורות.": ["One of the lines is missing a rating.", "В одной из строк нет оценки."],
  "כבר הגבתם לביקורת הזו.": ["You've already replied to this review.", "Вы уже ответили на этот отзыв."],
  "כבר יש לכם פרופיל מפעיל.": ["You already have a provider profile.", "У вас уже есть профиль исполнителя."],
  "המועד שהוצע לא תקין.": ["The proposed time isn't valid.", "Предложенное время недопустимо."],
  "צריך להתחבר כדי לשמור מפעילים.": ["Sign in to save providers.", "Войдите, чтобы сохранять исполнителей."],
  "צריך להתחבר.": ["Please sign in.", "Нужно войти в аккаунт."],

  /* ---------- Info pages */
  "המסמך הזה זמין בעברית בלבד, והנוסח העברי הוא המחייב. לשאלות עליו אפשר לפנות אלינו בכל שפה.": [
    "This document is available in Hebrew only, and the Hebrew text is the binding version. You can contact us about it in any language.",
    "Этот документ доступен только на иврите, и юридическую силу имеет текст на иврите. По вопросам о нём можно обращаться к нам на любом языке.",
  ],
  "שאלה על הזמנה? הכי מהיר דרך כפתור ההודעה באזור": ["A question about a booking? The quickest way is the message button in", "Вопрос о заказе? Быстрее всего — кнопка сообщения в разделе"],
  "מפעילים שרוצים להצטרף:": ["Providers who want to join:", "Исполнителям, которые хотят присоединиться:"],
  "טופס ההצטרפות": ["the sign-up form", "анкета регистрации"],
  "מוסדות:": ["Institutions:", "Организациям:"],
  "בקשה להצעות מחיר": ["request quotes", "запрос предложений"],
  "פרטי התקשרות": ["Contact details", "Контактные данные"],
  "בעיית נגישות? פרטי הממונה על הנגישות ב": ["An accessibility problem? The accessibility coordinator's details are in the ", "Проблема с доступностью? Контакты ответственного за доступность — в "],
  "הצהרת הנגישות": ["accessibility statement", "заявлении о доступности"],
  "מפעילת האתר:": ["Site operator:", "Владелец сайта:"],
  "כתובת:": ["Address:", "Адрес:"],
  "טלפון:": ["Phone:", "Телефон:"],
  "אימייל:": ["Email:", "Эл. почта:"],
  "שם בעל העסק": ["Business owner's name", "Имя владельца бизнеса"],
};

export default server;
