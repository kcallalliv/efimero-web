from nanoid import generate

def generate_code():
    # Genera un ID seguro para URL (10 caracteres)
    return generate(size=10)