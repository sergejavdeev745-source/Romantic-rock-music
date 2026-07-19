import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

const MAJOR_ARCANA = [
  { id: 0, name: 'Шут', emoji: '🃏', meaning: 'Начало нового пути, спонтанность, вера в жизнь' },
  { id: 1, name: 'Маг', emoji: '🪄', meaning: 'Сила воли, мастерство, создание' },
  { id: 2, name: 'Верховная Жрица', emoji: '🌙', meaning: 'Интуиция, тайны, подсознание' },
  { id: 3, name: 'Императрица', emoji: '👑', meaning: 'Изобилие, плодородие, природа' },
  { id: 4, name: 'Император', emoji: '🏛️', meaning: 'Власть, структура, порядок' },
  { id: 5, name: 'Жрец', emoji: '📿', meaning: 'Традиции, мудрость, обучение' },
  { id: 6, name: 'Влюблённые', emoji: '💕', meaning: 'Любовь, связь, выбор сердца' },
  { id: 7, name: 'Колесница', emoji: '⚡', meaning: 'Победа, движение, контроль' },
  { id: 8, name: 'Сила', emoji: '🦁', meaning: 'Внутренняя сила, терпение, храбрость' },
  { id: 9, name: 'Отшельник', emoji: '🏔️', meaning: 'Уединение, поиск истины, мудрость' },
  { id: 10, name: 'Колесо Фортуны', emoji: '🎡', meaning: 'Перемены, удача, судьба' },
  { id: 11, name: 'Справедливость', emoji: '⚖️', meaning: 'Баланс, истина, карма' },
  { id: 12, name: 'Повешенный', emoji: '🔄', meaning: 'Пауза, новый взгляд, жертва' },
  { id: 13, name: 'Смерть', emoji: '🦋', meaning: 'Трансформация, конец и новое начало' },
  { id: 14, name: 'Умеренность', emoji: '☯️', meaning: 'Баланс, терпение, гармония' },
  { id: 15, name: 'Дьявол', emoji: '🔥', meaning: 'Притяжение, искушение, тени' },
  { id: 16, name: 'Башня', emoji: '⛈️', meaning: 'Внезапные перемены, разрушение иллюзий' },
  { id: 17, name: 'Звезда', emoji: '⭐', meaning: 'Надежда, вдохновение, путь к свету' },
  { id: 18, name: 'Луна', emoji: '🌕', meaning: 'Иллюзии, сны, подсознание' },
  { id: 19, name: 'Солнце', emoji: '☀️', meaning: 'Радость, успех, жизненная сила' },
  { id: 20, name: 'Суд', emoji: '🔔', meaning: 'Пробуждение, вторые шансы, судьба' },
  { id: 21, name: 'Мир', emoji: '🌍', meaning: 'Завершение, гармония, целостность' },
]

function drawCards(count: number) {
  const shuffled = [...MAJOR_ARCANA].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

export async function POST(request: NextRequest) {
  try {
    const { question, spread } = await request.json()
    const count = spread === 'single' ? 1 : spread === 'three' ? 3 : 1
    const drawnCards = drawCards(count)

    const zai = await ZAI.create()

    let prompt = ''

    if (count === 1) {
      const card = drawnCards[0]
      prompt = `Ты — мистический таролог и провидец. Человек задаёт вопрос: "${question || 'Что меня ждёт?'}"
Выпала карта: "${card.name}" (${card.emoji}). Её значение: ${card.meaning}.

Дай глубокий, мистический и вдохновляющий расклад на эту карту. Ответь на русском языке. Сделай ответ красивым и поэтичным, как настоящий таролог. Обрати внимание на то, что карта говорит именно про этот вопрос. Дай конкретный совет. Формат: сначала название карты, потом расшифровка, потом трактовка по вопросу, и напоследок — совет. Не более 150 слов.`
    } else {
      const cardNames = drawnCards.map((c, i) => {
        const positions = ['Прошлое', 'Настоящее', 'Будущее']
        return `${positions[i]}: "${c.name}" (${c.emoji}) — ${c.meaning}`
      }).join('\n')

      prompt = `Ты — мистический таролог и провидец. Человек задаёт вопрос: "${question || 'Что меня ждёт?'}"
Выпали три карты:\n${cardNames}

Дай глубокий, мистический расклад на три карты (прошлое, настоящее, будущее). Ответь на русском языке. Сделай ответ красивым и поэтичным. Объясни каждую карту отдельно в контексте вопроса, а потом дай общий вывод и совет. Не более 250 слов.`
    }

    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      thinking: { type: 'disabled' }
    })

    const reading = completion.choices[0]?.message?.content || 'Не удалось получить расклад'

    return NextResponse.json({
      cards: drawnCards,
      reading,
      question: question || 'Что меня ждёт?'
    })
  } catch (error) {
    console.error('Tarot error:', error)
    return NextResponse.json(
      { error: 'Failed to get reading' },
      { status: 500 }
    )
  }
}