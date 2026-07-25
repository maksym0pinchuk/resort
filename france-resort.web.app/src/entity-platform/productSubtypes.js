export const restaurantProductSubtypeRegistry = {
  dish: {
    label: 'Страва',
    attributeFields: [
      {
        key: 'spicyLevel',
        label: 'Гострота',
        type: 'select',
        options: [
          { id: 'mild', title: 'Легке' },
          { id: 'medium', title: 'Середнє' },
          { id: 'hot', title: 'Гостре' },
          { id: 'extra-hot', title: 'Дуже гостре' },
        ],
      },
      {
        key: 'isVegetarian',
        label: 'Вегетаріанське',
        type: 'select',
        options: [
          { id: 'yes', title: 'Так' },
          { id: 'no', title: 'Ні' },
        ],
      },
      { key: 'cuisine', label: 'Кухня', type: 'text' },
    ],
  },
  drink: {
    label: 'Напій',
    attributeFields: [
      {
        key: 'alcoholType',
        label: 'Тип алкоголю',
        type: 'select',
        options: [
          { id: 'wine', title: 'Вино' },
          { id: 'beer', title: 'Пиво' },
          { id: 'spirits', title: 'Міцний алкоголь' },
          { id: 'non-alcoholic', title: 'Безалкогольний' },
        ],
      },
      {
        key: 'wineColor',
        label: 'Колір вина',
        type: 'select',
        options: [
          { id: 'red', title: 'Червоне' },
          { id: 'white', title: 'Біле' },
          { id: 'rose', title: 'Рожеве' },
        ],
        showIf: [{ key: 'alcoholType', operator: 'eq', value: 'wine' }],
      },
      {
        key: 'wineSugar',
        label: 'Цукор вина',
        type: 'select',
        options: [
          { id: 'dry', title: 'Сухе' },
          { id: 'semi-dry', title: 'Напівсухе' },
          { id: 'semi-sweet', title: 'Напівсолодке' },
          { id: 'sweet', title: 'Солодке' },
        ],
        showIf: [{ key: 'alcoholType', operator: 'eq', value: 'wine' }],
      },
      { key: 'country', label: 'Країна', type: 'text' },
    ],
  },
}

export function resolveActiveAttributes(subtypeDef, currentAttributes) {
  if (!subtypeDef) return []
  const attrs = currentAttributes ?? {}
  return subtypeDef.attributeFields.filter(field => {
    if (!field.showIf?.length) return true
    return field.showIf.every(condition => evaluateCondition(condition, attrs))
  })
}

function evaluateCondition(condition, attributes) {
  const value = attributes[condition.key]
  if (condition.operator === 'eq') return value === condition.value
  if (condition.operator === 'in') return Array.isArray(condition.value) && condition.value.includes(value)
  return false
}
