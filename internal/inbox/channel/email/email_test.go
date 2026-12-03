package email

import (
	"testing"

	"github.com/abhinavxd/libredesk/internal/testutil"
	"github.com/stretchr/testify/require"
)

func TestAliasVerificationMessageI18n(t *testing.T) {
	en := testutil.NewI18nLocale(t, "en-US")
	zh := testutil.NewI18nLocale(t, "zh-CN")

	tests := []struct {
		name        string
		email       *Email
		wantSubject string
		wantContent string
	}{
		{
			name:        "en-US with site name",
			email:       &Email{i18n: en, siteName: func() string { return "Acme Help" }},
			wantSubject: "Acme Help alias verification",
			wantContent: "This message verifies the sending capability of a Acme Help email alias.",
		},
		{
			name:        "en-US fallback OKAI",
			email:       &Email{i18n: en, siteName: func() string { return "  " }},
			wantSubject: "OKAI alias verification",
			wantContent: "This message verifies the sending capability of a OKAI email alias.",
		},
		{
			name:        "zh-CN with site name",
			email:       &Email{i18n: zh, siteName: func() string { return "星云客服" }},
			wantSubject: "星云客服 邮件别名验证",
			wantContent: "此邮件用于验证 星云客服 邮件别名的发信能力。",
		},
		{
			name:        "zh-CN fallback OKAI",
			email:       &Email{i18n: zh},
			wantSubject: "OKAI 邮件别名验证",
			wantContent: "此邮件用于验证 OKAI 邮件别名的发信能力。",
		},
		{
			name:        "nil i18n fallback",
			email:       &Email{},
			wantSubject: "OKAI alias verification",
			wantContent: "This message verifies the sending capability of a OKAI email alias.",
		},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			subj, body := tc.email.aliasVerificationMessage()
			require.Equal(t, tc.wantSubject, subj)
			require.Equal(t, tc.wantContent, body)
			require.NotContains(t, subj, "libredesk")
			require.NotContains(t, body, "libredesk")
		})
	}
}
