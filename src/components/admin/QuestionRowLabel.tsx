'use client'

import { useRowLabel } from '@payloadcms/ui'

/* each folded question on About me shows the question itself, not
   "Question 03" */
export default function QuestionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ heading?: string }>()
  return <span>{data?.heading?.trim() || `Question ${(rowNumber ?? 0) + 1}`}</span>
}
