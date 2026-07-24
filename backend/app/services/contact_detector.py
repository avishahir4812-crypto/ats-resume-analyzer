import re

def detect_contact(text):

    email_pattern = r'[\w\.-]+@[\w\.-]+\.\w+'

    phone_pattern = r'\b\d{10}\b'

    emails = re.findall(email_pattern, text)

    phones = re.findall(phone_pattern, text)

    return {
        "emails": emails,
        "phones": phones
    }