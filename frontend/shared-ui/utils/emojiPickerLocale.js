import { getActiveLocale, isChineseLocale } from './locale.js'

const ZH_STATIC_TEXTS = {
  placeholder: '搜索表情',
  skinTone: '肤色'
}

const ZH_GROUP_NAMES = {
  recent: '最近使用',
  smileys_people: '笑脸与人物',
  animals_nature: '动物与自然',
  food_drink: '食物与饮品',
  activities: '活动',
  travel_places: '旅行与地点',
  objects: '物品',
  symbols: '符号',
  flags: '旗帜'
}

/**
 * 获取 vue3-emoji-picker 的本地化配置。
 * 中文环境下返回中文 staticTexts 与 groupNames，其余语言返回空对象以保留组件默认文案。
 * @param {string} [lang]
 * @returns {{ staticTexts: Record<string, string>, groupNames: Record<string, string> }}
 */
export function getEmojiPickerLocale(lang = getActiveLocale()) {
  if (isChineseLocale(lang)) {
    return {
      staticTexts: ZH_STATIC_TEXTS,
      groupNames: ZH_GROUP_NAMES
    }
  }
  return {
    staticTexts: {},
    groupNames: {}
  }
}
