extends Control

func _on_registra_pressed() -> void:
	var codi: String = $Panell/Formulari/Codi.text
	$Panell/Formulari/CodiMostrat.text = codi
	# TODO: llig la resta de camps i actualitza la fitxa.
